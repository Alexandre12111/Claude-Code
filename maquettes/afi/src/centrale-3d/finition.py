"""Finition de l'image calculée : tons, rouge du logo, netteté, export WebP.
python finition.py centrale.png ../assets/skid.webp"""
import sys
import numpy as np
from PIL import Image, ImageFilter
a = np.asarray(Image.open(sys.argv[1]).convert("RGB"), float) / 255
a = np.clip((a - .012) / .933, 0, 1)
a = np.interp(a, [0, .10, .22, .30, .42, .60, .75, .88, 1], [0, .078, .172, .246, .378, .590, .752, .888, 1])   # noirs plus profonds, blancs francs
g = (a @ np.array([.2126, .7152, .0722]))[..., None]
a = np.clip(g + (a - g) * 1.08, 0, 1)
m = np.clip((a[..., 0] - np.maximum(a[..., 1], a[..., 2]) - .16) / .30, 0, 1)[..., None]
a = a * (1 - m) + a * np.array([.84, .50, .74]) * m   # le rouge du logo retrouve sa teinte
im = Image.fromarray((a * 255).round().astype("uint8")).filter(ImageFilter.UnsharpMask(1.1, 55, 2))
im.save(sys.argv[2], quality=92, method=6)
print(sys.argv[2], im.size)
