# Chroma-key flat green/magenta backgrounds into transparent webp cutouts
# usage: python3 chroma_key.py in.jpg out.webp [max_size] [--holes]  (--holes also clears enclosed background gaps)
import sys
import numpy as np
from PIL import Image, ImageFilter


def dil(m, n=1):
    for _ in range(n):
        o = m.copy(); o[1:] |= m[:-1]; o[:-1] |= m[1:]; o[:, 1:] |= m[:, :-1]; o[:, :-1] |= m[:, 1:]; m = o
    return m


def key(src, dst, size=560, holes=False):
    im = Image.open(src).convert('RGB'); im.thumbnail((size, size))
    a = np.asarray(im).astype(float); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    c = a[2:8, 2:8].reshape(-1, 3).mean(0)
    green = c[1] > c[0]
    spill = (g - np.maximum(r, b)) if green else (np.minimum(r, b) - g)
    hard = spill > 60
    reach = np.zeros_like(hard)
    reach[0, :] = hard[0, :]; reach[-1, :] = hard[-1, :]; reach[:, 0] = hard[:, 0]; reach[:, -1] = hard[:, -1]
    while True:
        n = dil(reach) & hard
        if (n == reach).all(): break
        reach = n
    if holes:
        reach = reach | hard
    band = dil(reach, 3) & ~reach
    alpha = np.ones(hard.shape); alpha[reach] = 0
    soft = np.clip(1 - (spill - 15) / 60, 0, 1)
    alpha[band] = np.minimum(alpha[band], soft[band])
    near = np.ones_like(reach) if holes else dil(reach, 4)
    if green:
        m = np.maximum(r, b); a[..., 1] = np.where(near & (g > m), m, g)
    else:
        ex = np.clip(np.minimum(r, b) - g, 0, None) * near; a[..., 0] -= ex; a[..., 2] -= ex
    out = Image.fromarray(np.clip(a, 0, 255).astype('uint8'))
    out.putalpha(Image.fromarray((alpha * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(0.7)))
    out = out.crop(out.getbbox())
    out.save(dst, 'WEBP', quality=88)
    return out.size


if __name__ == '__main__':
    print(key(sys.argv[1], sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 560, '--holes' in sys.argv))
