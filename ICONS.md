# Icon Generation Instructions

The application needs icon files for PWA and desktop app. You can:

## Option 1: Use Online Tools (Easiest)

Visit any of these free tools:
- https://favicon.io/
- https://realfavicongenerator.net/
- https://www.favicon-generator.org/

Upload a logo and download:
- `icon.png` (512x512) - Main icon
- `icon-192.png` (192x192) - PWA small icon
- `icon-512.png` (512x512) - PWA large icon

## Option 2: Create Your Own

1. Use any graphic design tool (Canva, Figma, Photoshop)
2. Create a 512x512 image with:
   - Blue background (#3B82F6)
   - White medical cross
   - Store/pharmacy symbol
3. Export as PNG
4. Resize to create different sizes

## Option 3: Use Placeholder (For Testing)

The logo.svg file in public/ folder already has a placeholder design.
You can convert this to PNG using:
- https://cloudconvert.com/svg-to-png
- Or any image editing software

## Where to Place Icons

```
public/
├── icon.png        # 512x512 - Used by Electron
├── icon-192.png    # 192x192 - PWA small
├── icon-512.png    # 512x512 - PWA large
└── logo.svg        # Already created (vector)
```

## For Now

The app will work without actual icon files. The logo.svg is already created.
Browser will show default favicon until you add proper icons.

## Quick Generate (Using logo.svg)

If you have ImageMagick or similar tool installed:

```bash
# Convert SVG to PNG (512x512)
convert public/logo.svg -resize 512x512 public/icon-512.png

# Create 192x192 version
convert public/icon-512.png -resize 192x192 public/icon-192.png

# Copy for main icon
cp public/icon-512.png public/icon.png
```

Or use online converters as mentioned above.

---

**Note**: The application is fully functional without custom icons. Add them when you're ready to brand the application.
