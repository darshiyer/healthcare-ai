#!/usr/bin/env python3
"""
Create a better test prescription image for OCR testing
"""

from PIL import Image, ImageDraw, ImageFont
import os

def create_better_test_prescription():
    """Create a better test prescription image"""
    
    # Create a white image with better dimensions
    width, height = 1200, 800
    image = Image.new('RGB', (width, height), 'white')
    draw = ImageDraw.Draw(image)
    
    # Try to use a better font
    try:
        # Try different font options
        font_options = [
            "/System/Library/Fonts/Arial.ttf",
            "/System/Library/Fonts/Helvetica.ttc",
            "/System/Library/Fonts/Times.ttc",
            "/Library/Fonts/Arial.ttf"
        ]
        
        font = None
        for font_path in font_options:
            try:
                font = ImageFont.truetype(font_path, 24)
                small_font = ImageFont.truetype(font_path, 18)
                break
            except:
                continue
        
        if font is None:
            font = ImageFont.load_default()
            small_font = ImageFont.load_default()
            
    except:
        font = ImageFont.load_default()
        small_font = ImageFont.load_default()
    
    # Add prescription content with better spacing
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
    
    # Draw the content with better positioning
    y_position = 80
    for line in content:
        if line.startswith("PRESCRIPTION"):
            draw.text((100, y_position), line, fill='black', font=font)
            y_position += 50
        elif line.startswith("Medications:") or line.startswith("Instructions:"):
            draw.text((100, y_position), line, fill='blue', font=font)
            y_position += 40
        elif line.startswith("1.") or line.startswith("2.") or line.startswith("3."):
            draw.text((100, y_position), line, fill='black', font=font)
            y_position += 35
        elif line.startswith("   "):
            draw.text((120, y_position), line, fill='darkgreen', font=small_font)
            y_position += 30
        elif line.startswith("-"):
            draw.text((120, y_position), line, fill='red', font=small_font)
            y_position += 30
        else:
            draw.text((100, y_position), line, fill='black', font=font)
            y_position += 35
    
    # Save the image
    output_path = "better_test_prescription.png"
    image.save(output_path)
    print(f"✅ Better test prescription created: {output_path}")
    print(f"📁 Location: {os.path.abspath(output_path)}")
    print(f"📏 Size: {image.size}")
    
    return output_path

if __name__ == "__main__":
    create_better_test_prescription() 