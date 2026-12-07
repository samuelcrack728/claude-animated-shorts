# Upscale the SDXL-Turbo portraits (576x1024) to 1152x2048 JPEGs for the compositor, with a light sharpen.
import glob, os
from PIL import Image, ImageFilter
for p in sorted(glob.glob('real/img/*.png')):
    o = p[:-4] + '.jpg'
    if os.path.exists(o) and os.path.getmtime(o) > os.path.getmtime(p): continue
    im = Image.open(p).convert('RGB').resize((1152, 2048), Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=2, percent=70, threshold=2))
    im.save(o, quality=90)
