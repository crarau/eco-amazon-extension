#!/usr/bin/env python3
from PIL import Image, ImageDraw, ImageFont
import os

def create_icon(size):
    # Create a new image with a gradient background
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    # Draw a circle with gradient effect (simplified)
    center = size // 2
    radius = int(size * 0.45)
    
    # Draw filled circle (gradient approximation with solid color)
    for i in range(radius, 0, -1):
        alpha = int(255 * (i / radius))
        color = (102, 126, 234, alpha)  # #667eea with varying alpha
        draw.ellipse(
            [center - i, center - i, center + i, center + i],
            fill=color
        )
    
    # Add a leaf emoji-like shape in the center
    leaf_size = int(size * 0.3)
    leaf_color = (255, 255, 255, 255)  # White
    
    # Draw a simple leaf shape
    points = [
        (center, center - leaf_size),  # top
        (center - leaf_size//2, center),  # left
        (center, center + leaf_size//2),  # bottom
        (center + leaf_size//2, center),  # right
    ]
    draw.polygon(points, fill=leaf_color)
    
    return img

# Generate icons for different sizes
sizes = [16, 32, 48, 128]

for size in sizes:
    icon = create_icon(size)
    icon.save(f'icons/icon{size}.png', 'PNG')
    print(f'Created icon{size}.png')

print("All icons generated successfully!")