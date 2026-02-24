import requests
import os

url = "http://127.0.0.1:8000/predict"
# Find any jpg file to test
test_file = None
for root, dirs, files in os.walk("."):
    for file in files:
        if file.endswith(".jpg"):
            test_file = os.path.join(root, file)
            break
    if test_file: break

if not test_file:
    print("No test image found. Please place a .jpg in the current directory.")
else:
    print(f"Testing with {test_file}...")
    with open(test_file, 'rb') as f:
        files = {'file': f}
        try:
            r = requests.post(url, files=files)
            print(f"Status Code: {r.status_code}")
            print(f"Response: {r.text}")
        except Exception as e:
            print(f"Error: {e}")
