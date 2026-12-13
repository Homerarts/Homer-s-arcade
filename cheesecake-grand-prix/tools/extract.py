import numpy as np, json, os
from PIL import Image
from scipy import ndimage as nd

SRC = 'assets/source/original_spritesheet.png'
OUT = 'assets/sprites'
os.makedirs(OUT, exist_ok=True)
im = np.array(Image.open(SRC).convert('RGB')).astype(int)
BG = np.array([253, 247, 241])
S = 4  # native pixel size of the art

# name: (x0, y0, x1, y1, keep_multi, colors)
SPR = {
 # player car — side frames
 'car_side_0': (436, 40, 606, 152, False, 20),
 'car_side_1': (628, 40, 800, 152, False, 20),
 'car_side_2': (818, 40, 990, 152, False, 20),
 'car_side_3': (1004, 38, 1166, 152, False, 20),
 # alternative cars
 'car_alt_cream': (440, 198, 602, 312, False, 20),
 'car_alt_berry': (628, 198, 794, 312, False, 22),
 'car_alt_choco': (822, 200, 986, 312, False, 20),
 'car_alt_sugar': (1012, 200, 1176, 312, False, 20),
 # animation frames
 'car_anim_0': (446, 362, 614, 458, False, 20),
 'car_anim_1': (638, 362, 804, 458, False, 20),
 'car_anim_2': (822, 362, 988, 458, False, 20),
 'car_anim_3': (1010, 360, 1178, 458, False, 20),
 # steering
 'car_left': (432, 510, 578, 628, False, 20),
 'car_center': (628, 510, 768, 628, False, 20),
 'car_right': (819, 510, 960, 628, False, 20),
 'car_crash': (1000, 505, 1178, 628, True, 22),
 # obstacles
 'obs_block': (40, 675, 151, 773, False, 16),
 'obs_round': (184, 677, 308, 767, False, 16),
 'obs_cream': (340, 667, 464, 767, False, 12),
 'obs_berries': (494, 663, 635, 768, False, 18),
 'obs_crumbs': (656, 678, 805, 763, True, 12),
 # power ups
 'pw_star': (864, 677, 954, 764, False, 10),
 'pw_cream': (979, 676, 1077, 766, False, 12),
 'pw_bolt': (1101, 663, 1178, 766, False, 10),
 # markers
 'mk_fork': (41, 810, 87, 939, False, 10),
 'mk_spoon': (140, 806, 220, 939, False, 10),
 'mk_fork_bow': (254, 810, 334, 937, False, 14),
 'mk_spoon_bow': (375, 804, 455, 937, False, 14),
 'mk_flag_check': (490, 804, 590, 936, False, 12),
 'mk_flag_cake': (606, 804, 716, 936, False, 14),
 'mk_arch_check': (738, 807, 955, 933, False, 14),
 'mk_arch_cake': (971, 799, 1169, 933, False, 14),
 # road overlays (clouds / dust)
 'fx_cloud_0': (813, 1004, 884, 1047, False, 6),
 'fx_cloud_1': (893, 991, 977, 1051, False, 6),
 'fx_cloud_2': (986, 989, 1068, 1051, False, 6),
 'fx_cloud_3': (1066, 970, 1189, 1054, False, 6),
 # hud
 'ui_play': (839, 1255, 893, 1310, False, 8),
 'ui_pause': (929, 1255, 981, 1310, False, 8),
 'ui_sound': (1018, 1258, 1075, 1307, False, 8),
 'ui_gear': (1108, 1255, 1164, 1310, False, 8),
 'ui_finish': (803, 1138, 1016, 1245, False, 16),
}

def bgmask(c):
    d = np.abs(c - BG).sum(2)
    r, g, b = c[..., 0], c[..., 1], c[..., 2]
    lum = (r + g + b) / 3
    sat = c.max(2) - c.min(2)
    shadow = (lum > 170) & (sat < 48) & (d < 110)
    return (d < 42) | shadow

def clean(name, box, multi, ncol):
    x0, y0, x1, y1 = box
    c = im[y0:y1, x0:x1]
    bm = bgmask(c)
    # flood from border through background-like pixels
    lab, _ = nd.label(bm)
    border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    trans = np.isin(lab, list(border))
    op = ~trans
    # remove label-pill bleed / specks at full res
    lab2, n2 = nd.label(op)
    if n2:
        sizes = nd.sum(op, lab2, range(1, n2 + 1))
        if multi:
            keep = [i + 1 for i, s in enumerate(sizes) if s >= max(60, sizes.max() * 0.01)]
        else:
            keep = [int(np.argmax(sizes)) + 1]
        op = np.isin(lab2, keep)
        op = nd.binary_fill_holes(op) if not multi else op
    # downscale to native pixel grid (pick best phase)
    H, W = op.shape
    best = None
    for py in range(S):
        for px in range(S):
            h, w = (H - py) // S, (W - px) // S
            blk = c[py:py + h * S, px:px + w * S].reshape(h, S, w, S, 3)
            var = blk.var(axis=(1, 3)).sum()
            if best is None or var < best[0]:
                best = (var, py, px)
    _, py, px = best
    h, w = (H - py) // S, (W - px) // S
    cb = c[py:py + h * S, px:px + w * S].reshape(h, S, w, S, 3)
    ob = op[py:py + h * S, px:px + w * S].reshape(h, S, w, S)
    a = ob.mean(axis=(1, 3))
    # median colour of opaque pixels in each block (crisper than mean)
    cc = cb.transpose(0, 2, 1, 3, 4).reshape(h, w, S * S, 3)
    oo = ob.transpose(0, 2, 1, 3).reshape(h, w, S * S)
    col = np.zeros((h, w, 3))
    for yy in range(h):
        for xx in range(w):
            m = oo[yy, xx]
            px_ = cc[yy, xx][m] if m.any() else cc[yy, xx]
            col[yy, xx] = np.median(px_, axis=0)
    alpha = a >= 0.5
    # despeckle: drop opaque pixels with <2 opaque 4-neighbours, fill pinholes
    nb = nd.convolve(alpha.astype(int), np.array([[0, 1, 0], [1, 0, 1], [0, 1, 0]]), mode='constant')
    alpha &= nb >= 2 if not multi else nb >= 1
    hole = (~alpha) & (nd.convolve(alpha.astype(int), np.array([[0, 1, 0], [1, 0, 1], [0, 1, 0]]), mode='constant') >= 4)
    alpha |= hole
    if not multi:
        l3, n3 = nd.label(alpha)
        if n3 > 1:
            sz = nd.sum(alpha, l3, range(1, n3 + 1))
            alpha = l3 == (np.argmax(sz) + 1)
    # palette quantise opaque colours
    ys, xs = np.nonzero(alpha)
    pix = col[ys, xs].astype(np.uint8)[None]
    q = Image.fromarray(pix, 'RGB').quantize(ncol, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB')
    qp = np.array(q)[0]
    outa = np.zeros((h, w, 4), np.uint8)
    outa[ys, xs, :3] = qp
    outa[ys, xs, 3] = 255
    if name.startswith('car_'):
        c3 = outa[..., :3].astype(int)
        lum = c3.mean(2); sat = c3.max(2) - c3.min(2)
        sh = (outa[..., 3] > 0) & (lum > 105) & (sat < 140) & (c3[..., 2] > c3[..., 0] * 0.42)
        tr = outa[..., 3] == 0
        lab4, _ = nd.label(sh | tr)
        bad = set(np.unique(lab4[tr])) - {0}
        kill = np.isin(lab4, list(bad)) & sh
        outa[kill] = 0
    if not multi:
        for _ in range(3):
            a_ = outa[..., 3] > 0
            nb2 = nd.convolve(a_.astype(int), np.array([[0,1,0],[1,0,1],[0,1,0]]), mode='constant')
            outa[a_ & (nb2 <= 1)] = 0
        l5, n5 = nd.label(outa[..., 3] > 0)
        if n5 > 1:
            sz = nd.sum(outa[..., 3] > 0, l5, range(1, n5 + 1))
            outa[l5 != (np.argmax(sz) + 1)] = 0
    # trim
    yy, xx = np.nonzero(outa[..., 3])
    outa = outa[yy.min():yy.max() + 1, xx.min():xx.max() + 1]
    Image.fromarray(outa, 'RGBA').save(f'{OUT}/{name}.png')
    return outa.shape

def flat(name, box, ncol):
    x0, y0, x1, y1 = box
    c = im[y0:y1, x0:x1].astype(np.uint8)
    h, w = c.shape[0] // S, c.shape[1] // S
    small = Image.fromarray(c[:h * S, :w * S]).resize((w, h), Image.BOX)
    small = small.quantize(ncol, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB')
    small.save(f'{OUT}/{name}.png')
    return small.size

info = {}
for k, v in SPR.items():
    info[k] = clean(k, v[:4], v[4], v[5])
# flat tiles & backgrounds (inset past the rounded corners)
FLAT = {
 'tile_road': ((24, 984, 199, 1082), 10),
 'tile_road_edge': ((216, 984, 367, 1082), 14),
 'tile_edge_straight': ((388, 984, 499, 1082), 14),
 'tile_edge_curve_a': ((523, 984, 642, 1082), 14),
 'tile_edge_curve_b': ((666, 984, 780, 1082), 14),
 'bg_hills': ((18, 1149, 382, 1300), 40),
 'bg_castle': ((401, 1149, 787, 1300), 40),
}
for k, (b, n) in FLAT.items():
    info[k] = flat(k, b, n)
print(info)
