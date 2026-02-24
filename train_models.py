import os
import numpy as np
import cv2
import tensorflow as tf
from tensorflow.keras import layers, models
from sklearn.model_selection import train_test_split

# NOTE: This script assumes you have the UTKFace dataset downloaded.
# Dataset can be found here: https://susanqq.github.io/UTKFace/

DATASET_PATH = "UTKFace/"
IMAGE_SIZE = (224, 224)

def load_data(path, limit=2000):
    images = []
    ages = []
    genders = []
    
    count = 0
    for filename in os.listdir(path):
        if count >= limit: break
        if not filename.endswith(".jpg"): continue
        
        # UTKFace format: [age]_[gender]_[race]_[date].jpg
        parts = filename.split("_")
        if len(parts) < 3: continue
        
        try:
            age = int(parts[0])
            gender = int(parts[1]) # 0 for male, 1 for female
            
            img = cv2.imread(os.path.join(path, filename))
            img = cv2.resize(img, IMAGE_SIZE)
            img = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
            img = img / 255.0
            
            images.append(img)
            ages.append(age)
            genders.append(gender)
            count += 1
        except:
            continue
            
    return np.array(images), np.array(ages), np.array(genders)

def build_gender_model():
    model = models.Sequential([
        layers.Conv2D(32, (3, 3), activation='relu', input_shape=(224, 224, 3)),
        layers.MaxPooling2D((2, 2)),
        layers.Conv2D(64, (3, 3), activation='relu'),
        layers.MaxPooling2D((2, 2)),
        layers.Conv2D(128, (3, 3), activation='relu'),
        layers.MaxPooling2D((2, 2)),
        layers.Flatten(),
        layers.Dense(64, activation='relu'),
        layers.Dropout(0.5),
        layers.Dense(1, activation='sigmoid')
    ])
    model.compile(optimizer='adam', loss='binary_crossentropy', metrics=['accuracy'])
    return model

def build_age_model():
    model = models.Sequential([
        layers.Conv2D(32, (3, 3), activation='relu', input_shape=(224, 224, 3)),
        layers.MaxPooling2D((2, 2)),
        layers.Conv2D(64, (3, 3), activation='relu'),
        layers.MaxPooling2D((2, 2)),
        layers.Conv2D(128, (3, 3), activation='relu'),
        layers.MaxPooling2D((2, 2)),
        layers.Flatten(),
        layers.Dense(64, activation='relu'),
        layers.Dense(1, activation='linear') # Regression for age
    ])
    model.compile(optimizer='adam', loss='mse', metrics=['mae'])
    return model

def main():
    if not os.path.exists(DATASET_PATH):
        print(f"Dataset path {DATASET_PATH} not found. Please download UTKFace and place it in the project root.")
        return

    print("Loading data...")
    X, y_age, y_gender = load_data(DATASET_PATH)
    
    X_train, X_test, y_age_train, y_age_test, y_gen_train, y_gen_test = train_test_split(
        X, y_age, y_gender, test_size=0.15, random_state=42
    )

    print("Training Gender Model...")
    gender_model = build_gender_model()
    gender_model.fit(X_train, y_gen_train, epochs=5, validation_split=0.15, batch_size=32)
    gender_model.save("backend/model/gender_model.h5")
    print("Gender model saved.")

    print("Training Age Model...")
    age_model = build_age_model()
    age_model.fit(X_train, y_age_train, epochs=5, validation_split=0.15, batch_size=32)
    age_model.save("backend/model/age_model.h5")
    print("Age model saved.")

if __name__ == "__main__":
    main()
