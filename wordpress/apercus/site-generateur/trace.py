import sys
from PIL import Image, ImageFilter
import numpy as np, potrace
src, out = sys.argv[1], sys.argv[2]
im = Image.open(src).convert('L')
# encre = sombre sur fond blanc ; agrandissement x4 pour des courbes lisses
S = 4
im = im.resize((im.width*S, im.height*S), Image.LANCZOS).filter(ImageFilter.GaussianBlur(1.2))
a = np.array(im)
mask = a < 200            # or (~153 luminance) contre blanc 255
ys, xs = np.where(mask)
x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
pad = 2*S
mask = mask[y0-pad:y1+pad+1, x0-pad:x1+pad+1]
bm = potrace.Bitmap(~mask)
path = bm.trace(turdsize=20, turnpolicy=potrace.POTRACE_TURNPOLICY_MINORITY, alphamax=1.0, opticurve=True, opttolerance=0.2)
k = 1.0/S
def f(v): return '%d' % round(v*k)
parts = []
for curve in path:
    p = curve.start_point
    d = ['M%s %s' % (f(p.x), f(p.y))]
    for seg in curve.segments:
        if seg.is_corner:
            d.append('L%s %s L%s %s' % (f(seg.c.x), f(seg.c.y), f(seg.end_point.x), f(seg.end_point.y)))
        else:
            d.append('C%s %s %s %s %s %s' % (f(seg.c1.x), f(seg.c1.y), f(seg.c2.x), f(seg.c2.y), f(seg.end_point.x), f(seg.end_point.y)))
    d.append('Z')
    parts.append(''.join(d))
W, H = mask.shape[1]*k, mask.shape[0]*k
svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 %s %s"><path fill="currentColor" fill-rule="evenodd" d="%s"/></svg>' % (f(mask.shape[1]), f(mask.shape[0]), ''.join(parts))
open(out, 'w').write(svg)
print('viewBox', W, H, 'courbes', len(path), 'octets', len(svg))
