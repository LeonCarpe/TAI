from PIL import Image

# Open image
img = Image.open("../../.gemini/antigravity/brain/248dba03-a93f-47ab-9a17-84dc4b970f95/tai_logo_1789511490143.jpg")

# Convert to RGB (to avoid alpha issues with jpeg)
img = img.convert("RGB")

# Crop whitespace (simple approach since bg is white)
bg = Image.new("RGB", img.size, (255, 255, 255))
diff = Image.composite(img, bg, img.convert("L").point(lambda x: 255 if x < 250 else 0, mode="1"))
bbox = img.convert("L").point(lambda x: 0 if x > 245 else 255).getbbox()

if bbox:
    # Add some padding (e.g. 10% of width)
    w = bbox[2] - bbox[0]
    h = bbox[3] - bbox[1]
    pad = int(max(w, h) * 0.15)
    img = img.crop((
        max(0, bbox[0] - pad),
        max(0, bbox[1] - pad),
        min(img.width, bbox[2] + pad),
        min(img.height, bbox[3] + pad)
    ))

# Make it square by pasting into a white square
w, h = img.size
size = max(w, h)
square = Image.new("RGB", (size, size), (255, 255, 255))
square.paste(img, ((size - w) // 2, (size - h) // 2))

# Save sizes
square.resize((512, 512), Image.Resampling.LANCZOS).save("public/icons/icon-512x512.png", "PNG")
square.resize((192, 192), Image.Resampling.LANCZOS).save("public/icons/icon-192x192.png", "PNG")
square.resize((180, 180), Image.Resampling.LANCZOS).save("src/app/apple-icon.png", "PNG")
square.resize((32, 32), Image.Resampling.LANCZOS).save("src/app/favicon.ico", format="ICO")
