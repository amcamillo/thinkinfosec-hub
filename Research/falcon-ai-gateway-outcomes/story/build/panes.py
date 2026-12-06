"""Cut the signal-box cover into glass panes: zones (colour + region) split into ~100px cells, seams become lead.
Usage: python build/panes.py ../cover.webp .
Outputs: atlas.webp, atlas-grey.webp, lead.webp, panes.json (+ _groups.png preview)"""
import json, sys, numpy as np
from PIL import Image
from scipy import ndimage as nd

src, out = sys.argv[1], sys.argv[2]
im = np.asarray(Image.open(src).convert('RGB')).astype(int)
H, W, _ = im.shape
r, g, b = im[..., 0], im[..., 1], im[..., 2]
white = im.min(2) > 238
lab, n = nd.label(white)
edge = set(lab[0]) | set(lab[-1]) | set(lab[:, 0]) | set(lab[:, -1])
bg = np.isin(lab, [e for e in edge if e])  # white connected to the border only
solid = ~bg

yy, xx = np.mgrid[0:H, 0:W]
def box(x0, y0, x1, y1): return (xx >= x0) & (xx < x1) & (yy >= y0) & (yy < y1)
grp = np.full((H, W), 'frame', dtype=object)
grp[box(290, 30, 1100, 240)] = 'roof'
grp[box(0, 660, W, H)] = 'tracks'
grp[box(30, 700, 480, 1060)] = 'loco-l'
grp[box(830, 680, 1280, 1060)] = 'loco-r'
grp[box(360, 295, 575, 450)] = 'instrument'
grp[box(580, 330, 835, 455)] = 'levers'
grp[box(830, 310, 1080, 700)] = 'signalman'
grp[box(235, 585, 420, 760)] = 'arms'
grp[box(535, 585, 710, 760)] = 'arms'
grp[box(815, 585, 985, 760)] = 'arms'
mag = (r > 170) & (g < 120) & (b > 70) & (r - g > 90)
teal = (g > 150) & (b > 130) & (r < 110)
grp[teal & (yy > 290)] = 'token'
grp[mag & box(260, 330, 900, 640)] = 'rod'
grp[(grp == 'rod') & box(740, 330, 790, 440)] = 'lever'
grp[box(1020, 640, 1075, 720) & teal] = 'token'
grp[~solid] = ''

CELL = 100
panes, crops = [], []
cellid = -np.ones((H, W), int)
k = 0
for gname in sorted(set(np.unique(grp)) - {''}):
    gm = grp == gname
    for cy0 in range(0, H, CELL):
        for cx0 in range(0, W, CELL):
            m = gm & box(cx0, cy0, cx0 + CELL, cy0 + CELL)
            if m.sum() < 40: continue
            cellid[m] = k; k += 1
lead_src = np.zeros((H, W), bool)
for i in range(k):
    m = cellid == i
    ys, xs = np.nonzero(m)
    sl = (slice(ys.min(), ys.max() + 1), slice(xs.min(), xs.max() + 1))
    if m.sum() < 60: continue
    px = im[m]
    mr, mg, mb = px.mean(0)
    panes.append(dict(id=len(panes), g=str(grp[m][0]), x=int(sl[1].start), y=int(sl[0].start), w=int(sl[1].stop - sl[1].start), h=int(sl[0].stop - sl[0].start),
                      cx=round(float(xs.mean()), 1), cy=round(float(ys.mean()), 1), a=int(m.sum()), c=[int(mr), int(mg), int(mb)]))
    crops.append((sl, nd.binary_dilation(m, iterations=1)[sl]))
    cellid_i = i
# seams: where neighbouring solid pixels belong to different cells
seam = np.zeros((H, W), bool)
for dy, dx in ((0, 1), (1, 0)):
    a = cellid[:H - dy, :W - dx]; c = cellid[dy:, dx:]
    d = (a != c) & (a >= 0) & (c >= 0)
    seam[:H - dy, :W - dx] |= d; seam[dy:, dx:] |= d
seam = nd.binary_dilation(seam, iterations=1) & solid
lead = np.zeros((H, W, 4), np.uint8)
lead[seam] = (28, 20, 14, 150)
Image.fromarray(lead).save(f'{out}/lead.webp', quality=82, method=6)

order = sorted(range(len(panes)), key=lambda q: -panes[q]['h'])
AW, pad, x, y, rowh = 1600, 2, 0, 0, 0
for q in order:
    p = panes[q]
    if x + p['w'] + pad > AW: x, y, rowh = 0, y + rowh + pad, 0
    p['ax'], p['ay'] = x, y
    x += p['w'] + pad; rowh = max(rowh, p['h'])
AH = y + rowh
atlas = np.zeros((AH, AW, 4), np.uint8); grey = np.zeros((AH, AW, 4), np.uint8)
gl = (im * [0.3, 0.59, 0.11]).sum(2)
for p, (sl, m) in zip(panes, crops):
    m = m & solid[sl]
    a = atlas[p['ay']:p['ay'] + p['h'], p['ax']:p['ax'] + p['w']]
    gg = grey[p['ay']:p['ay'] + p['h'], p['ax']:p['ax'] + p['w']]
    a[m, :3] = im[sl][m]; a[m, 3] = 255
    v = np.clip(gl[sl][m] * 0.85 + 20, 0, 255)
    gg[m, 0] = v; gg[m, 1] = v; gg[m, 2] = v; gg[m, 3] = 255
Image.fromarray(atlas).save(f'{out}/atlas.webp', quality=84, method=6)
Image.fromarray(grey).save(f'{out}/atlas-grey.webp', quality=78, method=6)
json.dump(dict(W=W, H=H, panes=panes), open(f'{out}/panes.json', 'w'), separators=(',', ':'))
from collections import Counter
print(len(panes), 'panes', dict(Counter(p['g'] for p in panes)), 'atlas', AW, AH)
