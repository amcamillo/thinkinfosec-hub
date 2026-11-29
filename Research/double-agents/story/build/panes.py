"""Split the Double Agents cover into panes along its circuit traces.
The cover is inverted from the context-vs-mcp glass: navy, teal and magenta are the glass,
and the white circuit traces are the lead. Background = white outside the head silhouette.
Usage: python build/panes.py ../cover.webp .   ->  atlas.webp, atlas-grey.webp, lead.webp, panes.json, _groups.png"""
import json, sys, numpy as np
from PIL import Image
from scipy import ndimage as nd

src, out = sys.argv[1], sys.argv[2]
img = Image.open(src).convert('RGB')
img = img.resize((img.width * 2, img.height * 2), Image.LANCZOS)   # flat vector art: upscale for smoother edges
im = np.asarray(img).astype(int)
H, W, _ = im.shape
white = im.min(2) > 120
ink = ~(im.min(2) > 235)
sil = nd.binary_closing(ink, iterations=14)
sil = nd.binary_fill_holes(sil)
sil = nd.binary_erosion(sil, iterations=2) | ink
sil = nd.binary_fill_holes(sil)
lead = white & sil
glass = sil & ~lead
# glass splits by colour (teal face, magenta face, navy brain); the navy is also cut into wedges around the chip
r_, g_, b_ = im[..., 0], im[..., 1], im[..., 2]
teal = glass & (g_ > 140) & (r_ < 130)
mag = glass & (r_ > 140) & (g_ < 130)
navy = glass & ~teal & ~mag
CX, CY = 632, 524
yy0, xx0 = np.mgrid[0:H, 0:W]
ang = (np.arctan2(yy0 - CY, xx0 - CX) + np.pi) / (2 * np.pi)
rad = np.hypot(yy0 - CY, xx0 - CX)
wedge = (np.floor(ang * 16).astype(int) % 16) + 16 * (rad > 300)
lab = np.zeros((H, W), int); n = 0
for cls, mask in ((1, teal), (2, mag)):
    l, k = nd.label(mask); lab[l > 0] = l[l > 0] + n; n += k
nl, nk = nd.label(navy)
big = np.bincount(nl.ravel())[nl] > 20000
key = np.where(navy, nl * 64 + np.where(big, wedge, 0), 0)
u, inv = np.unique(key, return_inverse=True); inv = inv.reshape(H, W)
lab[navy] = inv[navy] + n; n += len(u)
sizes = np.bincount(lab.ravel())
objs = nd.find_objects(lab)
MID = 632

def group(cx, cy, mr, mg, mb, a, w, h):
    if mg > 150 and mr < 120: return 'face-L'
    if mr > 150 and mg < 120: return 'face-R'
    if abs(cx - MID) < 40 and abs(cy - 524) < 60 and a < 20000: return 'chip'
    if a < 2600 and w < 70 and h < 70 and 200 < cx < 1060: return 'node'
    return 'brain-L' if cx < MID else 'brain-R'

panes, crops = [], []
for i, sl in enumerate(objs, start=1):
    if sl is None or sizes[i] < 60: continue
    ys, xs = sl
    m = nd.binary_dilation(lab[sl] == i, iterations=1)
    yy, xx = np.nonzero(lab[sl] == i)
    cy, cx = yy.mean() + ys.start, xx.mean() + xs.start
    mr, mg, mb = im[sl][lab[sl] == i].mean(0)
    w, h = xs.stop - xs.start, ys.stop - ys.start
    panes.append(dict(id=len(panes), g=group(cx, cy, mr, mg, mb, int(sizes[i]), w, h), x=xs.start, y=ys.start, w=w, h=h,
                      cx=round(cx, 1), cy=round(cy, 1), a=int(sizes[i]), c=[int(mr), int(mg), int(mb)]))
    crops.append((sl, m))

tiny = glass & (sizes[lab] < 60)
lm = lead | tiny
lr = np.zeros((H, W, 4), np.uint8); lr[lm, :3] = im[lm]; lr[lm, 3] = 255
Image.fromarray(lr).save(f'{out}/lead.webp', quality=86, method=6)

order = sorted(range(len(panes)), key=lambda k: -panes[k]['h'])
AW, pad, x, y, rowh = 1600, 2, 0, 0, 0
for k in order:
    p = panes[k]
    if x + p['w'] + pad > AW: x, y, rowh = 0, y + rowh + pad, 0
    p['ax'], p['ay'] = x, y; x += p['w'] + pad; rowh = max(rowh, p['h'])
AH = y + rowh
atlas = np.zeros((AH, AW, 4), np.uint8); grey = np.zeros((AH, AW, 4), np.uint8)
gl = (im * [0.3, 0.59, 0.11]).sum(2)
for p, (sl, m) in zip(panes, crops):
    a = atlas[p['ay']:p['ay'] + p['h'], p['ax']:p['ax'] + p['w']]
    gg = grey[p['ay']:p['ay'] + p['h'], p['ax']:p['ax'] + p['w']]
    a[m, :3] = im[sl][m]; a[m, 3] = 255
    v = np.clip(gl[sl][m] * 0.85 + 30, 0, 255); gg[m, 0] = v; gg[m, 1] = v; gg[m, 2] = v; gg[m, 3] = 255
Image.fromarray(atlas).save(f'{out}/atlas.webp', quality=88, method=6)
Image.fromarray(grey).save(f'{out}/atlas-grey.webp', quality=82, method=6)
json.dump(dict(W=W, H=H, panes=panes), open(f'{out}/panes.json', 'w'), separators=(',', ':'))
from collections import Counter
print(len(panes), 'panes', Counter(p['g'] for p in panes), 'atlas', AW, AH, 'size', W, H)

pal = {'face-L': (0, 200, 170), 'face-R': (230, 0, 140), 'brain-L': (60, 70, 160), 'brain-R': (120, 60, 160),
       'chip': (255, 200, 0), 'node': (255, 120, 0)}
v = np.full((H, W, 3), 255, np.uint8); v[lm] = 20
for p, (sl, m) in zip(panes, crops):
    sub = v[sl]; sub[m & ~lm[sl]] = pal[p['g']]
Image.fromarray(v).resize((W // 2, H // 2)).save(f'{out}/_groups.png')
