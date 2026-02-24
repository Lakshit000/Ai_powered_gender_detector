# Project Requirements

This document outlines the software and library requirements for the **AI Face Detector** project.

## System Requirements
- **Python:** 3.8 or higher
- **Node.js:** 18.0 or higher
- **npm:** 9.0 or higher
- **Web Browser:** Modern browser with ESM support (Chrome, Firefox, Safari, Edge)
- **Webcam:** Optional (required for live detection features)

## Backend Dependencies (Python)
The backend is built with FastAPI and utilizes OpenCV and DeepFace for facial analysis.

### Core Framework
- `fastapi`: Modern, fast (high-performance) web framework for building APIs.
- `uvicorn`: Lightning-fast ASGI server implementation.

### AI & Computer Vision
- `opencv-python`: Specialized library for computer vision tasks.
- `numpy`: Fundamental package for scientific computing with Python.
- `pillow`: Python Imaging Library for image processing.
- `deepface`: A lightweight face recognition and facial attribute analysis framework.
- `tf-keras`: TensorFlow Keras for deep learning models.

### Utilities
- `python-multipart`: Required for handling file uploads/form-data.

## Frontend Dependencies (Node.js)
The frontend is a high-performance SPA built with Vite and React.

### Core Framework
- `react`: A JavaScript library for building user interfaces.
- `react-dom`: Entry point for working with the DOM in React.

### Styling & UI
- `tailwindcss`: A utility-first CSS framework for rapid UI development.
- `@tailwindcss/vite`: Tailwind CSS integration for Vite.
- `lucide-react`: A clean and consistent icon library.
- `autoprefixer`: A PostCSS plugin to parse CSS and add vendor prefixes.
- `postcss`: A tool for transforming CSS with JavaScript.

### Networking & Tooling
- `axios`: Promise-based HTTP client for the browser.
- `vite`: Next-generation frontend tooling.
- `eslint`: Pluggable linting utility for JavaScript and JSX.
