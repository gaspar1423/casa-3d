"""Generates the tiling oak vinyl, sofa fabric and concrete textures.

Run with Blender, which supplies numpy and image export:
  blender -b --python tools/make_textures.py
"""
from pathlib import Path

import bpy
import numpy as np

OUT = Path(__file__).resolve().parent.parent / "assets" / "textures"
OAK = np.array([195, 151, 107]) / 255  # Mean colour of the chosen vinyl sample (vinil_chao).
rng = np.random.default_rng(20)


def save(name, rgb, quality):
    """rgb is an sRGB array with row 0 at the top."""
    h, w = rgb.shape[:2]
    pixels = np.ones((h, w, 4), np.float32)
    pixels[:, :, :3] = np.clip(rgb, 0, 1)[::-1]
    image = bpy.data.images.new(name, w, h)
    image.pixels.foreach_set(pixels.ravel())
    image.filepath_raw = str(OUT / f"{name}.jpg")
    image.file_format = "JPEG"
    image.save(quality=quality)


def noise(h, w, sy, sx):
    """Tiling Gaussian noise, blurred by sy and sx pixels, with unit deviation."""
    fy, fx = np.fft.fftfreq(h)[:, None], np.fft.rfftfreq(w)[None]
    blur = np.exp(-2 * np.pi**2 * ((fy * sy) ** 2 + (fx * sx) ** 2))
    field = np.fft.irfft2(np.fft.rfft2(rng.standard_normal((h, w))) * blur, (h, w))
    return (field - field.mean()) / field.std()


def oak_vinyl():
    """3.66 x 1.80 m of floor: ten rows of 1220 x 180 mm planks."""
    w, h, rows, per_row = 3072, 1500, 10, 3
    ph, pw = h // rows, w // per_row
    fine, grain = noise(h, w, 0.7, 45), noise(h, w, 2.2, 160)
    warp, cloud = noise(h, w, 16, 170), noise(h, w, 26, 300)
    pores = np.clip(noise(h, w, 0.55, 14) - 1.35, 0, 1.6)
    tone = np.zeros((h, w))
    tint = np.zeros((h, w))
    joint = np.zeros((h, w))
    yy, xx = np.mgrid[0:ph, 0:pw]
    for row in range(rows):
        shift = int(pw * ((row * 0.382) % 1))
        for col in range(per_row):
            # Growth rings: long arches in some planks, nearly straight lines in others.
            arch = rng.uniform(0.35, 1) if rng.random() < 0.5 else 0.06
            centre, start = rng.uniform(0.25, 0.75) * ph, rng.uniform(-0.2, 1.2) * pw
            at = (row * ph + yy, (col * pw + shift + xx) % w)
            across = (yy - centre) / ph * 2
            along = (xx - start) / pw * 2.4 * arch
            rings = np.hypot(across * 1.6, along) * rng.uniform(10, 15) + warp[at] * 0.8
            line = (0.5 + 0.5 * np.sin(rings * 2 * np.pi / 1.6)) ** 2.2
            tone[at] = rng.normal(0, 0.022) - 0.045 * line
            tint[at] = rng.normal(0, 0.012)
            edge = np.minimum(np.minimum(yy, ph - 1 - yy), np.minimum(xx, pw - 1 - xx))
            joint[at] = np.clip(1 - edge / 2.2, 0, 1)
    tone += 0.016 * grain + 0.011 * fine + 0.016 * cloud - 0.055 * pores
    tone -= tone.mean()
    colour = OAK * (1 + tone[:, :, None] * np.array([1.0, 1.22, 1.5]))
    colour += tint[:, :, None] * np.array([0.5, 0, -0.7])
    colour *= 1 - 0.27 * joint[:, :, None]
    save("oak-vinyl-color", colour, 84)
    # Red is height for the bump map, green is roughness.
    height = 0.62 + 0.03 * fine - 0.16 * pores - 0.5 * joint
    rough = 0.80 + 0.05 * cloud + 0.03 * fine + 0.12 * pores + 0.15 * joint
    save("oak-vinyl-relief", np.dstack([height, rough, height])[::2, ::2], 80)


def sofa_fabric():
    """16 x 16 cm of soft beige basket weave with uneven yarn."""
    n, threads = 512, 64
    y, x = np.mgrid[0:n, 0:n] / n * threads
    over = (np.floor(x) + np.floor(y)) % 2 == 0
    warp = np.sin(np.pi * (x % 1)) ** 0.6 * (0.72 + 0.28 * np.sin(np.pi * (y % 1)))
    weft = np.sin(np.pi * (y % 1)) ** 0.6 * (0.72 + 0.28 * np.sin(np.pi * (x % 1)))
    height = np.where(over, warp, weft) + 0.10 * noise(n, n, 0.8, 0.8)
    yarn = np.where(over, noise(n, n, 26, 2.4), noise(n, n, 2.4, 26))
    tone = 0.83 + 0.15 * height + 0.013 * yarn
    save("sofa-fabric-color", np.array([222, 209, 190]) / 255 * tone[:, :, None], 86)
    save("sofa-fabric-relief", np.dstack([0.15 + 0.7 * height] * 3), 82)



def concrete():
    """2 x 2 m of smooth cast concrete with faint clouds and small air holes."""
    n = 1024
    clouds = 0.6 * noise(n, n, 90, 90) + 0.4 * noise(n, n, 28, 34)
    sand = 0.6 * noise(n, n, 0.7, 0.7) + 0.4 * noise(n, n, 2.5, 2.5)
    holes = np.clip(noise(n, n, 1.6, 1.6) - 3.1, 0, 0.8) / 0.8
    tone = 1 + 0.035 * clouds + 0.022 * sand - 0.28 * holes
    save("concrete-color", np.array([176, 173, 167]) / 255 * tone[:, :, None], 82)
    save("concrete-relief", np.dstack([0.6 + 0.05 * sand - 0.45 * holes] * 3)[::2, ::2], 78)



def calacatta():
    """2.4 x 2.4 m of polished Calacatta Gold: nine different 80 x 80 cm tiles."""
    n, per = 1536, 3
    size = n // per
    white = np.array([243, 241, 237]) / 255
    gold, grey = np.array([163, 131, 94]) / 255, np.array([150, 144, 136]) / 255
    sheet = np.zeros((n, n, 3))
    y, x = np.mgrid[0:size, 0:size] / size
    for row in range(per):
        for col in range(per):
            # Cut each tile from its own larger field, as no two neighbours match.
            def field(blur):
                return noise(2 * size, 2 * size, blur, blur)[:size, :size]

            broad, middle, fine = field(95), field(26), field(5)
            tile = np.repeat((white * 1.0)[None, None], size, 0).repeat(size, 1)
            cloud = np.clip(0.5 * field(120) + 0.5 * field(45) - 0.35, 0, 2)
            tile -= 0.05 * cloud[:, :, None] * np.array([0.9, 1.0, 1.1])

            def vein(angle, offset, width, strength, colour):
                nonlocal tile
                a = np.radians(angle)
                line = (x - 0.5) * np.sin(a) - (y - 0.5) * np.cos(a) - offset
                line = line + 0.085 * broad + 0.028 * middle + 0.0045 * fine
                presence = np.clip(0.62 + 0.5 * field(60), 0, 1)
                thick = width * (0.45 + 0.9 * np.clip(0.5 + 0.6 * field(34), 0, 1.6))
                core = np.exp(-((line / thick) ** 2))
                halo = np.exp(-((line / (thick * 6)) ** 2)) * np.clip(0.4 + 0.5 * field(12), 0, 1)
                amount = np.clip((core * (0.75 + 0.25 * field(3)) + 0.3 * halo) * presence * strength, 0, 1)
                tile = tile * (1 - amount[:, :, None]) + colour * amount[:, :, None]

            lean = rng.uniform(48, 72)
            main = rng.uniform(-0.28, 0.28)
            vein(lean, main, 0.0065, 0.85, gold)
            vein(lean + rng.uniform(-9, 9), main + rng.uniform(0.02, 0.05), 0.003, 0.5, grey)
            vein(lean + rng.uniform(18, 38), rng.uniform(-0.4, 0.4), 0.0022, 0.5, gold)
            vein(lean - rng.uniform(25, 60), rng.uniform(-0.4, 0.4), 0.0016, 0.35, grey)
            joint = np.minimum(np.minimum(x, 1 - x), np.minimum(y, 1 - y)) * size < 1
            tile[joint] = np.array([205, 201, 193]) / 255
            sheet[row * size : (row + 1) * size, col * size : (col + 1) * size] = tile
    save("calacatta-gold", sheet, 86)


# One after another: they share the random sequence.
oak_vinyl()
sofa_fabric()
concrete()
calacatta()
