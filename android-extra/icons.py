# Zet icon-512.png om naar Android-app-iconen.
import os, shutil
from PIL import Image
res = 'android/app/src/main/res'
shutil.rmtree(os.path.join(res, 'mipmap-anydpi-v26'), ignore_errors=True)
src = Image.open('icon-512.png').convert('RGBA')
for name, size in {'mdpi': 48, 'hdpi': 72, 'xhdpi': 96, 'xxhdpi': 144, 'xxxhdpi': 192}.items():
    d = os.path.join(res, 'mipmap-' + name)
    os.makedirs(d, exist_ok=True)
    img = src.resize((size, size), Image.LANCZOS)
    for f in ('ic_launcher', 'ic_launcher_round', 'ic_launcher_foreground'):
        img.save(os.path.join(d, f + '.png'))
