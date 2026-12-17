"""Fast checks for the exploration games' pictures (no browser).

- every .webp under challenge/explore/assets decodes;
- every entry of the ratio table R in art/kit.js matches the picture's real width / height;
- every picture the art code names (asset('game', 'name'), A('name') with its game, or a 'game/name' key) exists.
"""
import re, sys, glob, os
from PIL import Image

ROOT = os.path.join(os.path.dirname(__file__), '..', 'challenge', 'explore')
ASSETS = os.path.join(ROOT, 'assets')
errors = []

sizes = {}
for f in glob.glob(os.path.join(ASSETS, '**', '*.webp'), recursive=True):
    try:
        with Image.open(f) as im:
            im.load()
            sizes[os.path.relpath(f, ASSETS)] = im.size
    except Exception as e:
        errors.append(f'cannot decode {os.path.relpath(f, ROOT)}: {e}')

kit = open(os.path.join(ROOT, 'art', 'kit.js'), encoding='utf-8').read()
for key, ratio in re.findall(r"^\s+'([a-z0-9-]+/[a-z0-9-]+)': ([0-9.]+),$", kit, re.M):
    g, n = key.split('/')
    size = sizes.get(f'{g}/game/{n}.webp')
    if not size:
        errors.append(f'R names a missing picture: {key}')
    elif abs(size[0] / size[1] - float(ratio)) > 0.005 * size[0] / size[1]:
        errors.append(f'R[{key}] = {ratio}, the picture is {size[0]}x{size[1]} ({size[0] / size[1]:.4f})')

for art in glob.glob(os.path.join(ROOT, 'art', '*.js')):
    src = open(art, encoding='utf-8').read()
    game = os.path.basename(art)[:-3]
    m = re.search(r"const A = n => k\.asset\('([a-z0-9-]+)', n\)", src)
    names = set(re.findall(r"asset\('([a-z0-9-]+)', '([a-z0-9-]+)'\)", src))
    if m:
        names |= {(m.group(1), n) for n in re.findall(r"\bA\('([a-z0-9-]+)'\)", src)}
    names |= set(re.findall(r"k\.(?:put|box)\('([a-z0-9-]+)/([a-z0-9-]+)'", src))
    for g, n in sorted(names):
        if f'{g}/game/{n}.webp' not in sizes:
            errors.append(f'{os.path.basename(art)} uses a missing picture: {g}/{n}')

print(f'{len(sizes)} pictures checked')
for e in errors:
    print('✗', e)
sys.exit(1 if errors else 0)
