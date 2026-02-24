import os
import io
import numpy as np
import cv2
import tempfile
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from utils.face_detector import detect_faces, MEDIAPIPE_AVAILABLE

# Attempt to load Pro-Level DeepFace
try:
    from deepface import DeepFace
    DEEPFACE_AVAILABLE = True
    print("DeepFace production library loaded.")
except ImportError:
    DEEPFACE_AVAILABLE = False
    print("DeepFace not found. Using high-accuracy ResNet fallbacks.")

app = FastAPI(title="Production AI Gender & Age API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Shared Config
MODEL_MEAN_VALUES = (78.4263377603, 87.7689143744, 114.895847746)
AGE_LIST = ['(0-2)', '(4-6)', '(8-12)', '(15-20)', '(25-32)', '(38-43)', '(48-53)', '(60-100)']
GENDER_LIST = ['Male', 'Female']
AGE_GROUPS = ['0-12', '13-19', '20-35', '36-55', '56+']

def map_age_group(age_label):
    if age_label in ['(0-2)', '(4-6)', '(8-12)']: return '0-12'
    if age_label == '(15-20)': return '13-19'
    if age_label == '(25-32)': return '20-35'
    if age_label in ['(38-43)', '(48-53)']: return '36-55'
    return '56+'

# Fallback Globals
age_net = None
gender_net = None

def find_model_path(filename):
    for loc in ["backend/model", "model"]:
        path = os.path.join(loc, filename)
        if os.path.exists(path): return path
    return None

@app.on_event("startup")
async def load_legacy_models():
    global age_net, gender_net
    print(f"MediaPipe Detection: {'AVAILABLE' if DEEPFACE_AVAILABLE or MEDIAPIPE_AVAILABLE else 'NOT FOUND'}")
    if not DEEPFACE_AVAILABLE:
        age_proto = find_model_path("age_deploy.prototxt")
        age_caffe = find_model_path("age_net.caffemodel")
        gen_proto = find_model_path("gender_deploy.prototxt")
        gen_caffe = find_model_path("gender_net.caffemodel")
        if all([age_proto, age_caffe, gen_proto, gen_caffe]):
            try:
                age_net = cv2.dnn.readNet(age_caffe, age_proto)
                gender_net = cv2.dnn.readNet(gen_caffe, gen_proto)
                print("Fallback Caffe models initialized.")
            except Exception as e:
                print(f"Error loading Caffe models: {e}")
        else:
            print("Warning: Legacy Caffe models not found. Prediction accuracy may be affected.")

@app.get("/")
def read_root():
    return {
        "status": "Production AI Ready",
        "engine": "DeepFace (RetinaFace)" if DEEPFACE_AVAILABLE else "ResNet SSD Fallback"
    }

@app.post("/predict")
async def predict(file: UploadFile = File(...)):
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="Invalid image type")

    contents = await file.read()
    nparr = np.frombuffer(contents, np.uint8)
    image = cv2.imdecode(nparr, int(cv2.IMREAD_COLOR))
    if image is None: raise HTTPException(status_code=400, detail="Invalid image")

    faces_data = []

    if DEEPFACE_AVAILABLE:
        try:
            # Production Logic: Use DeepFace with RetinaFace backend
            # Note: RetinaFace is significantly more accurate than standard OpenCV detections
            with tempfile.NamedTemporaryFile(delete=False, suffix=".jpg") as tmp:
                cv2.imwrite(tmp.name, image)
                results = DeepFace.analyze(
                    img_path=tmp.name, 
                    actions=['age', 'gender'],
                    detector_backend='retinaface',
                    enforce_detection=False,
                    align=True
                )
                os.unlink(tmp.name)
            
            # Results is always a list in newer DeepFace versions
            if not isinstance(results, list): results = [results]

            for res in results:
                # Map DeepFace labels to standard UI labels
                dominant_gender = res['dominant_gender']
                # DeepFace might return 'Man'/'Woman' or 'Male'/'Female' depending on version/model
                gender_label = "Male" if dominant_gender.lower() in ['man', 'male'] else "Female"
                
                age = res['age']
                # Finer grained age groups for better UI feedback
                age_grp = "0-12" if age <= 12 else "13-19" if age <= 19 else "20-35" if age <= 35 else "36-55" if age <= 55 else "56+"
                
                region = res['region']
                faces_data.append({
                    'gender': gender_label,
                    'gender_confidence': float(res['gender'][dominant_gender]) / 100.0,
                    'age_group': age_grp,
                    'exact_age_estimate': int(age),
                    'bounding_box': [region['x'], region['y'], region['w'], region['h']]
                })
        except Exception as e:
            print(f"DeepFace analysis failed: {e}. Falling back to legacy SSD models.")
    
    if not faces_data:
        # High-Accuracy Fallback Logic (ResNet SSD + Caffe)
        detected_faces = detect_faces(image)
        if not detected_faces:
            return {"faces": [], "count": 0, "message": "No faces detected"}

        clahe = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8,8))
        for res in detected_faces:
            roi = res["face"]
            box = res["box"]
            
            hsv = cv2.cvtColor(roi, cv2.COLOR_BGR2HSV)
            hsv[:,:,2] = clahe.apply(hsv[:,:,2])
            roi = cv2.cvtColor(hsv, cv2.COLOR_HSV2BGR)
            
            try:
                blob = cv2.dnn.blobFromImage(roi, 1.0, (227, 227), MODEL_MEAN_VALUES, swapRB=False)
                
                gender, g_conf = "Unknown", 0.0
                if gender_net:
                    gender_net.setInput(blob)
                    g_preds = gender_net.forward()
                    gender = GENDER_LIST[g_preds[0].argmax()]
                    g_conf = float(g_preds[0].max())

                age_grp = "Unknown"
                if age_net:
                    age_net.setInput(blob)
                    a_preds = age_net.forward()
                    age_grp = map_age_group(AGE_LIST[a_preds[0].argmax()])

                faces_data.append({
                    'gender': gender,
                    'gender_confidence': g_conf,
                    'age_group': age_grp,
                    'bounding_box': [int(box[0]), int(box[1]), int(box[2]), int(box[3])]
                })
            except: continue

    return {'faces': faces_data}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
