import cv2
import numpy as np
import os

try:
    import mediapipe as mp
    # Explicitly check for solutions attribute which is missing in some 3.14 environments
    if hasattr(mp, 'solutions'):
        from mediapipe.solutions import face_detection as mp_face_detection
        MEDIAPIPE_AVAILABLE = True
    else:
        MEDIAPIPE_AVAILABLE = False
        mp_face_detection = None
except (ImportError, AttributeError):
    MEDIAPIPE_AVAILABLE = False
    mp = None
    mp_face_detection = None

# SSD Face Detection Model Paths
# Check multiple locations because uvicorn might run from different CWD
MODEL_LOCATIONS = ["backend/model", "model"]
FACE_PROTOTXT = "face_deploy.prototxt"
FACE_MODEL = "res10_300x300_ssd_iter_140000.caffemodel"

def find_model_path(filename):
    for loc in MODEL_LOCATIONS:
        path = os.path.join(loc, filename)
        if os.path.exists(path):
            return path
    return None

proto_path = find_model_path(FACE_PROTOTXT)
model_path = find_model_path(FACE_MODEL)

face_net = None
if proto_path and model_path:
    try:
        face_net = cv2.dnn.readNet(model_path, proto_path)
        print("SSD Face Detector loaded successfully.")
    except Exception as e:
        print(f"Error loading SSD Face Detector: {e}")

def detect_faces(image):
    """
    Detects faces using MediaPipe (if available) or OpenCV SSD ResNet as the primary fallback.
    Applies a 15% margin margin as requested.
    """
    results = []
    h_img, w_img = image.shape[:2]

    if MEDIAPIPE_AVAILABLE and mp_face_detection:
        with mp_face_detection.FaceDetection(model_selection=1, min_detection_confidence=0.5) as face_detector:
            img_rgb = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
            mp_results = face_detector.process(img_rgb)
            if mp_results.detections:
                for detection in mp_results.detections:
                    bbox = detection.location_data.relative_bounding_box
                    x, y, bw, bh = int(bbox.xmin * w_img), int(bbox.ymin * h_img), int(bbox.width * w_img), int(bbox.height * h_img)
                    
                    # Expand bounding box
                    margin_x, margin_y = int(bw * 0.15), int(bh * 0.15)
                    nx, ny = max(0, x - margin_x), max(0, y - margin_y)
                    nw, nh = min(w_img - nx, bw + 2 * margin_x), min(h_img - ny, bh + 2 * margin_y)
                    
                    face_roi = image[ny:ny+nh, nx:nx+nw]
                    results.append({"face": face_roi, "box": (nx, ny, nw, nh)})
        if results: return results

    # Superior DNN SSD Detector
    if face_net:
        blob = cv2.dnn.blobFromImage(cv2.resize(image, (300, 300)), 1.0, (300, 300), (104.0, 177.0, 123.0))
        face_net.setInput(blob)
        detections = face_net.forward()

        boxes = []
        confidences = []

        for i in range(0, detections.shape[2]):
            confidence = detections[0, 0, i, 2]
            if confidence > 0.6: # Increased threshold for better precision
                box = detections[0, 0, i, 3:7] * np.array([w_img, h_img, w_img, h_img])
                (x, y, x2, y2) = box.astype("int")
                
                # Bounding box width and height
                bw, bh = x2 - x, y2 - y
                boxes.append([int(x), int(y), int(bw), int(bh)])
                confidences.append(float(confidence))

        # Apply Non-Maximum Suppression (NMS)
        indices = cv2.dnn.NMSBoxes(boxes, confidences, score_threshold=0.6, nms_threshold=0.4)
        
        if len(indices) > 0:
            for i in indices.flatten():
                x, y, bw, bh = boxes[i]
                
                # Expand bounding box by 15% margin
                margin_x, margin_y = int(bw * 0.15), int(bh * 0.15)
                nx, ny = max(0, x - margin_x), max(0, y - margin_y)
                nw, nh = min(w_img - nx, bw + 2 * margin_x), min(h_img - ny, bh + 2 * margin_y)
                
                face_roi = image[ny:ny+nh, nx:nx+nw]
                results.append({"face": face_roi, "box": (nx, ny, nw, nh)})
        return results

    # Absolute fallback to Haar if DNN fails
    return fallback_haar_detection(image)

def fallback_haar_detection(image):
    face_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')
    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    faces = face_cascade.detectMultiScale(gray, scaleFactor=1.05, minNeighbors=6, minSize=(40, 40))
    
    h_img, w_img = image.shape[:2]
    results = []
    for (x, y, w, h) in faces:
        margin_x, margin_y = int(w * 0.15), int(h * 0.15)
        nx, ny = max(0, x - margin_x), max(0, y - margin_y)
        nw, nh = min(w_img - nx, w + 2 * margin_x), min(h_img - ny, h + 2 * margin_y)
        face_roi = image[ny:ny+nh, nx:nx+nw]
        results.append({ "face": face_roi, "box": (nx, ny, nw, nh) })
    return results
