#!/usr/bin/env python3
"""
Create a test prescription image for OCR testing
"""

from PIL import Image, ImageDraw, ImageFont
import os

def create_test_prescription():
    """Create a test prescription image"""
    
    # Create a white image
    width, height = 800, 600
    image = Image.new('RGB', (width, height), 'white')
    draw = ImageDraw.Draw(image)
    
    # Try to use a default font, fallback to basic if not available
    try:
        font = ImageFont.truetype("/System/Library/Fonts/Arial.ttf", 20)
        small_font = ImageFont.truetype("/System/Library/Fonts/Arial.ttf", 16)
    except:
        font = ImageFont.load_default()
        small_font = ImageFont.load_default()
    
    # Add prescription content
    content = [
        "PRESCRIPTION",
        "",
        "Patient: John Doe",
        "Date: 2025-07-29",
        "",
        "Medications:",
        "",
        "1. Paracetamol 500mg",
        "   Take 1 tablet twice daily for 5 days",
        "",
        "2. Amoxicillin 250mg",
        "   Take 1 capsule three times daily for 7 days",
        "",
        "3. Ibuprofen 400mg",
        "   Take 1 tablet every 6 hours as needed",
        "",
        "Instructions:",
        "- Take with food",
        "- Complete full course",
        "- Contact doctor if side effects occur"
    ]
    
    # Draw the content
    y_position = 50
    for line in content:
        if line.startswith("PRESCRIPTION"):
            draw.text((50, y_position), line, fill='black', font=font)
            y_position += 40
        elif line.startswith("Medications:") or line.startswith("Instructions:"):
            draw.text((50, y_position), line, fill='blue', font=font)
            y_position += 30
        elif line.startswith("1.") or line.startswith("2.") or line.startswith("3."):
            draw.text((50, y_position), line, fill='black', font=font)
            y_position += 25
        elif line.startswith("   "):
            draw.text((50, y_position), line, fill='darkgreen', font=small_font)
            y_position += 20
        elif line.startswith("-"):
            draw.text((50, y_position), line, fill='red', font=small_font)
            y_position += 20
        else:
            draw.text((50, y_position), line, fill='black', font=font)
            y_position += 25
    
    # Save the image
    output_path = "test_prescription.png"
    image.save(output_path)
    print(f"✅ Test prescription created: {output_path}")
    print(f"📁 Location: {os.path.abspath(output_path)}")
    
    return output_path

if __name__ == "__main__":
    create_test_prescription() 