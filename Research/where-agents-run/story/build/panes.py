"""Cut the 'Your agent is not the model' cover into panes that follow its real objects.
The cover is an etching on white: every pane keeps its own ink, colour objects (teal smoke, magenta arms and pipes,
brass) are taken by hue and grown a few px to swallow their outlines, everything else is split by the object it sits in.
Lead = the cut lines between groups (thin ink), so panes can move and fade without leaving a ghost outline.
Usage: python build/panes.py ../cover.webp .  ->  atlas.webp, atlas-grey.webp, lead.webp, panes.json, _groups.png
Region boxes are in 1x cover pixels (1000 x 857); the art is upscaled 2x."""
import json, sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
from collections import Counter

src, out = sys.argv[1], sys.argv[2]
img = Image.open(src).convert('RGB')
img = img.resize((img.width * 2, img.height * 2), Image.LANCZOS)
im = np.asarray(img).astype(int)
H, W, _ = im.shape
S = 2
ink = im.min(2) < 236
sil = nd.binary_fill_holes(nd.binary_closing(ink, iterations=10)) | ink
sil = nd.binary_opening(sil, iterations=2) | ink

hsv = np.asarray(img.convert('HSV')).astype(int)
hue, sat, val = hsv[..., 0] * 360 / 255, hsv[..., 1] / 255, hsv[..., 2] / 255
yy, xx = np.mgrid[0:H, 0:W]
X, Y = xx / S, yy / S   # 1x coordinates

def box(x0, y0, x1, y1): return (X >= x0) & (X < x1) & (Y >= y0) & (Y < y1)
from PIL import ImageDraw
def poly(pts):
    m = Image.new('L', (W, H), 0); ImageDraw.Draw(m).polygon([(a * S, b * S) for a, b in pts], fill=1)
    return np.asarray(m).astype(bool)
def grow(m, n=4): return nd.binary_dilation(m, iterations=n) & sil & ~white_bg
white_bg = ~sil

teal = (hue > 150) & (hue < 185) & (sat > .45) & (val > .35) & box(370, 140, 670, 340)
mag = ((hue > 295) | (hue < 8)) & (sat > .45) & (val > .3)
brass = (hue > 30) & (hue < 60) & (sat > .3) & (val > .3)

g = np.full((H, W), '', dtype=object)
def put(name, m):
    m = m & sil & (g == '')
    g[m] = name

# colour objects first (they sit on top of everything)
put('smoke', grow(teal, 3))
put('pipes', grow(mag & box(150, 515, 760, 588), 3))
magB = grow(mag & box(150, 585, 900, 815), 4)
put('arm1', magB & (X < 380))
put('arm2', magB & (X >= 380) & (X < 545))
put('arm3', magB & (X >= 545) & (X < 690))
put('arm4', magB & (X >= 690))
put('bowl', grow(brass & box(480, 310, 625, 495), 3))
put('hornTop', grow(brass & box(640, 215, 760, 310), 3))
put('tube', grow(brass & box(740, 215, 800, 600), 3))
put('hornLow', grow(brass & box(660, 520, 760, 615), 3))
put('levers', grow(brass & box(170, 700, 320, 800), 3))
put('gears', grow(brass & box(110, 515, 400, 800), 3))
put('panel', box(695, 605, 775, 690))
# objects by the box they sit in
put('oracle', poly([(296, 214), (340, 198), (378, 218), (396, 262), (404, 300), (452, 372), (484, 462), (476, 494), (252, 494), (250, 330), (270, 296), (286, 252)]))
put('racks', box(385, 565, 625, 770))
put('terminal', box(520, 675, 695, 795))
put('levers', box(170, 715, 315, 800))
put('door', box(805, 582, 888, 798))
put('pediment', Y < 182)
put('colL', box(0, 182, 250, 500))
put('colR', box(785, 182, 1000, 500))
put('slab', box(0, 485, 1000, 545))
put('foundation', Y >= 795)
put('wallU', Y < 500)
put('wallB', Y >= 500)

# big stone groups are cut into blocks so the building can come apart; objects stay whole
BLOCK = {'pediment': (6, 1), 'wallU': (3, 2), 'wallB': (4, 2), 'slab': (4, 1), 'foundation': (4, 1)}
names = sorted(set(g[sil].tolist()) - {''})
lab = np.zeros((H, W), int); meta = []; n = 0
for name in names:
    m = g == name
    if name in BLOCK:
        nx, ny = BLOCK[name]
        ys, xs = np.nonzero(m); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
        cell = (np.clip((xx - x0) * nx // max(1, x1 - x0), 0, nx - 1) + nx * np.clip((yy - y0) * ny // max(1, y1 - y0), 0, ny - 1))
        for c in range(nx * ny):
            mc = m & (cell == c)
            if mc.sum() < 400: continue
            n += 1; lab[mc] = n; meta.append(name)
    else:
        if m.sum() < 200: continue
        n += 1; lab[m] = n; meta.append(name)

# lead: the cut lines between panes, in ink
edge = np.zeros((H, W), bool)
edge[:, 1:] |= (lab[:, 1:] != lab[:, :-1]) & (lab[:, 1:] > 0) & (lab[:, :-1] > 0)
edge[1:, :] |= (lab[1:, :] != lab[:-1, :]) & (lab[1:, :] > 0) & (lab[:-1, :] > 0)
outline = sil & ~nd.binary_erosion(sil, iterations=2)
lm = nd.binary_dilation(edge, iterations=1) | outline
lr = np.zeros((H, W, 4), np.uint8); lr[lm, :3] = (22, 26, 38); lr[lm, 3] = 230
Image.fromarray(lr).save(f'{out}/lead.webp', quality=86, method=6)

objs = nd.find_objects(lab)
panes, crops = [], []
for i, sl in enumerate(objs, start=1):
    if sl is None: continue
    ys, xs = sl
    m = lab[sl] == i
    py, px = np.nonzero(m)
    cy, cx = py.mean() + ys.start, px.mean() + xs.start
    mr, mg, mb = im[sl][m].mean(0)
    w, h = xs.stop - xs.start, ys.stop - ys.start
    panes.append(dict(id=len(panes), g=meta[i - 1], x=xs.start, y=ys.start, w=w, h=h,
                      cx=round(cx, 1), cy=round(cy, 1), a=int(m.sum()), c=[int(mr), int(mg), int(mb)]))
    crops.append((sl, nd.binary_dilation(m, iterations=1) & (lab[sl] > 0)))

order = sorted(range(len(panes)), key=lambda k: -panes[k]['h'])
AW, pad, x, y, rowh = 2048, 2, 0, 0, 0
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
    v = np.clip(gl[sl][m] * 0.8 + 35, 0, 255); gg[m, 0] = v; gg[m, 1] = v; gg[m, 2] = v; gg[m, 3] = 255
Image.fromarray(atlas).save(f'{out}/atlas.webp', quality=86, method=6)
Image.fromarray(grey).save(f'{out}/atlas-grey.webp', quality=80, method=6)
json.dump(dict(W=W, H=H, panes=panes), open(f'{out}/panes.json', 'w'), separators=(',', ':'))
print(len(panes), 'panes', Counter(p['g'] for p in panes), 'atlas', AW, AH, 'size', W, H)

rng = np.random.default_rng(3)
pal = {nm: tuple(int(v) for v in rng.integers(40, 230, 3)) for nm in names}
v = np.full((H, W, 3), 255, np.uint8)
for p, (sl, m) in zip(panes, crops):
    sub = v[sl]; sub[lab[sl] == p['id'] + 1] = pal[p['g']]
v[lm] = 20
Image.fromarray(v).resize((W // 2, H // 2)).save(f'{out}/_groups.png')
