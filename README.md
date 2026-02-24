# AI Face Detector

A premium, high-accuracy AI-powered face intelligence system for real-time demographic analysis. This application identifies gender and age groups using a combination of **DeepFace** (production-level) and high-accuracy **ResNet fallbacks**.

![Project Screenshot](https://raw.githubusercontent.com/google/material-design-icons/master/png/action/visibility/black/24dp/2x/outline_visibility_black_24dp.png) *(Placeholder icon for visual context)*

## 🚀 Features
- **Real-time Live Feed:** Detect and analyze faces instantly via webcam.
- **Image Upload:** Upload static images for deep biometric analysis.
- **DeepFace Integration:** Leverages state-of-the-art models for superior precision.
- **Premium UI:** Dark-themed, amber-accented interface with glassmorphism and smooth animations.
- **Responsive Design:** Optimized for both desktop and larger screen experiences.

## 🛠️ Tech Stack
- **Frontend:** React, Vite, Tailwind CSS v4, Lucide Icons.
- **Backend:** Python, FastAPI, OpenCV, Caffe Models, DeepFace.
- **API Architecture:** RESTful communication via Axios.

## 📦 Installation

### 1. Prerequisites
Ensure you have **Python 3.8+** and **Node.js 18+** installed on your system.

### 2. Backend Setup
Navigate to the root directory and install Python dependencies:
```bash
cd backend
pip install -r requirements.txt
```
**Important:** Download the pre-trained Caffe models required for the face detector:
```bash
cd ..
python download_caffe_models.py
```

### 3. Frontend Setup
Navigate to the `frontend` folder and install Node.js dependencies:
```bash
cd frontend
npm install
```

## 🚦 How to Run

### Start the Backend Server
From the root directory, run:
```bash
cd backend
uvicorn main:app --reload --port 8000
```
The API documentation will be available at [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs).

### Start the Frontend Dev Server
In a new terminal, run:
```bash
cd frontend
npm run dev
```
The application will be accessible at [http://127.0.0.1:5175](http://127.0.0.1:5175) (or the port specified in your console).

## 📂 REQUIRED PROJECT STRUCTURE

```text
AI Face Detector/
├── backend/
│   ├── model/                # AI model storage (Caffe models)
│   ├── utils/                # Detection & processing logic
│   ├── main.py               # FastAPI server entry point
│   ├── requirements.txt      # Python dependencies
│   └── train_v2.py           # Model refinement scripts
├── frontend/
│   ├── src/
│   │   ├── components/       # UI components (Upload, Webcam, Results)
│   │   ├── api/              # API communication layer
│   │   ├── App.jsx           # Main application structure
│   │   └── index.css         # Amber-themed global styles
│   ├── package.json          # Node.js dependencies
│   ├── vite.config.js        # Vite + Tailwind configuration
│   └── index.html            # HTML entry point
├── README.md                 # Project documentation
├── requirements.md           # Technical requirements listing
├── download_caffe_models.py  # Utility to pull model assets
└── train_models.py           # Core training scripts
```

## ⚖️ License
This project is for educational and biometric research purposes.
