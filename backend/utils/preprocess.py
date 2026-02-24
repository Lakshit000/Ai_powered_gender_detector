import cv2
import numpy as np

def preprocess_face(face_image, target_size=(224, 224)):
    """
    Resizes and normalizes a face image for model prediction.
    """
    # Resize to target size
    face_resized = cv2.resize(face_image, target_size)
    
    # Convert BGR to RGB (OpenCV uses BGR, most models use RGB)
    face_rgb = cv2.cvtColor(face_resized, cv2.COLOR_BGR2RGB)
    
    # Normalize pixel values to [0, 1]
    face_normalized = face_rgb.astype('float32') / 255.0
    
    # Add batch dimension
    face_input = np.expand_dims(face_normalized, axis=0)
    
    return face_input
