"""Places the portrait cutout on a pink disc.

Run after scripts/portrait.py, from the project root (also needs pillow):
    python scripts/disc.py
"""
import json
import cv2
import numpy as np
from PIL import Image, ImageDraw

PINK = (255, 143, 184)
SS = 2  # supersampling for smooth edges

photo = cv2.cvtColor(cv2.imread("client/public/me.jpeg"), cv2.COLOR_BGR2RGB)
h, w = photo.shape[:2]
series = json.load(open("client/src/garden/portrait.json"))

# Rebuild the outline from its Fourier series.
t = np.linspace(0, 1, 6000, endpoint=False)
z = np.full(t.size, complex(*series["center"]))
for f, re, im in series["terms"]:
    z += complex(re, im) * np.exp(2j * np.pi * f * t)
mask = np.zeros((h * SS, w * SS), np.uint8)
cv2.fillPoly(mask, [(np.c_[z.real, z.imag] * SS).astype(np.int32)], 255)
mask = cv2.resize(mask, (w, h), interpolation=cv2.INTER_AREA)

# Drop bright, colourless wall pixels caught between strands at the edge.
hsv = cv2.cvtColor(photo, cv2.COLOR_RGB2HSV)
edge = cv2.erode(mask, np.ones((61, 61))) == 0
edge[640:] = False
wall = np.clip((hsv[..., 2].astype(float) - 95) / 70, 0, 1) * (hsv[..., 1] < 45)
alpha = np.where(edge, mask * (1 - wall), mask).astype(np.uint8)
alpha = cv2.GaussianBlur(alpha, (3, 3), 0)

person = Image.fromarray(np.dstack([photo, alpha]))
size = 1000
scale = 1.14  # keeps the dark hair on pink, where it stays visible
person = person.resize((round(w * scale), round(h * scale)), Image.LANCZOS)
canvas = Image.new("RGBA", (size, size), (0, 0, 0, 0))
big = Image.new("L", (size * SS, size * SS), 0)
ImageDraw.Draw(big).ellipse((0, 0, size * SS - 1, size * SS - 1), fill=255)
disc = big.resize(canvas.size, Image.LANCZOS)
canvas.paste(Image.new("RGBA", canvas.size, (*PINK, 255)), (0, 0), disc)

# Clip the person to the disc.
allowed = np.array(disc)
layer = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
layer.paste(person, ((size - person.width) // 2 - 12, 95 - round(145 * scale)))
layer = np.array(layer)
layer[..., 3] = (layer[..., 3].astype(int) * allowed // 255).astype(np.uint8)
canvas.alpha_composite(Image.fromarray(layer))
canvas.save("client/public/portrait-disc.webp", quality=88, method=6)
