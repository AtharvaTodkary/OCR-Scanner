import sys
import pytesseract
from PIL import Image
import json

pytesseract.pytesseract.tesseract_cmd = r"C:\Program Files\Tesseract-OCR\tesseract.exe"

image_path = sys.argv[1]

try:
    text = pytesseract.image_to_string(Image.open(image_path))
    print(json.dumps({"success": True, "text": text}))
except Exception as e:
    print(json.dumps({"success": False, "error": str(e)}))