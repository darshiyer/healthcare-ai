import torch
from transformers import TrOCRProcessor, VisionEncoderDecoderModel
from PIL import Image
import io
import logging

class OCRProcessor:
    def __init__(self):
        self.processor = None
        self.model = None
        self._load_model()
    
    def _load_model(self):
        """Load TrOCR model for text recognition"""
        try:
            # Using a smaller model for faster processing
            model_name = "microsoft/trocr-base-handwritten"
            self.processor = TrOCRProcessor.from_pretrained(model_name)
            self.model = VisionEncoderDecoderModel.from_pretrained(model_name)
            
            if torch.cuda.is_available():
                self.model.to("cuda")
            
            logging.info("TrOCR model loaded successfully")
        except Exception as e:
            logging.error(f"Error loading TrOCR model: {e}")
            raise
    
    def extract_text(self, image_data: bytes) -> str:
        """Extract text from prescription image"""
        try:
            # Convert bytes to PIL Image
            image = Image.open(io.BytesIO(image_data)).convert("RGB")
            
            # Preprocess image
            pixel_values = self.processor(image, return_tensors="pt").pixel_values
            
            if torch.cuda.is_available():
                pixel_values = pixel_values.to("cuda")
            
            # Generate text
            with torch.no_grad():
                generated_ids = self.model.generate(pixel_values)
                generated_text = self.processor.batch_decode(generated_ids, skip_special_tokens=True)[0]
            
            logging.info(f"Extracted text: {generated_text}")
            return generated_text.strip()
            
        except Exception as e:
            logging.error(f"Error in OCR processing: {e}")
            raise Exception(f"Failed to extract text from image: {str(e)}")
    
    def validate_image(self, image_data: bytes) -> bool:
        """Validate that the uploaded file is a valid image"""
        try:
            image = Image.open(io.BytesIO(image_data))
            image.verify()
            return True
        except Exception:
            return False 