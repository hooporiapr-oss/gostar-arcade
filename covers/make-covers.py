# Gostar Arcade game covers. Each cover is drawn from what the game actually shows on screen:
# the star-field speed check (Tempo), red-only targets (Reactific), the flashing arrow (Swipe It),
# the 2-1-2 zone court (Zona, Zona Roja, Encadena) and the half-court grid (Echo, Flash Find).
# Regenerate: python3 make-covers.py  (writes the SVG files next to this script)
import math, random, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'brand'))
import importlib.util
_spec = importlib.util.spec_from_file_location('brand', os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'brand', 'make-brand.py'))
B = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(B)
W, H = 320, 200
NAVY = B.NAVY
def svg(name, title, accent, body, defs=''):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" role="img" aria-label="{title}">'
            f'<title>{title}</title><defs>'
            f'<radialGradient id="bg" cx="50%" cy="45%" r="75%"><stop offset="0" stop-color="{accent}" stop-opacity=".28"/>'
            f'<stop offset=".55" stop-color="{NAVY}" stop-opacity="1"/><stop offset="1" stop-color="#05071a"/></radialGradient>'
            f'<filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4" result="b"/>'
            f'<feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>{defs}' + B.defs('k', .45) + '</defs>'
            f'<rect width="{W}" height="{H}" fill="url(#bg)"/>{body}'
            + B.mark(30, 28, 15, 'color', True, 'k')
            + _title(title, accent) + '</svg>\n')
def _title(title, accent):
    d, w = B.text_path(B.F900, title.upper(), 0, 0, 27, track=0.02, stretch=1.08)
    return (f'<path d="{d}" fill="#fff" transform="translate(16 {H-18})"/>'
            f'<rect x="16" y="{H-12}" width="{min(w, W-32):.0f}" height="3" rx="1.5" fill="{accent}"/>')
def stars(n, seed):
    r = random.Random(seed); return ''.join(f'<circle cx="{r.uniform(0,W):.0f}" cy="{r.uniform(0,H-40):.0f}" r="{r.choice([.6,.9,1.2])}" fill="#fff" opacity="{r.uniform(.25,.8):.2f}"/>' for _ in range(n))
# 2-1-2 zone court: half court seen from above with the five zone spots
SPOTS = [(110, 62), (210, 62), (160, 96), (110, 130), (210, 130)]
def court(line='#ffffff', op=.35):
    return (f'<g fill="none" stroke="{line}" stroke-opacity="{op}" stroke-width="2">'
            f'<rect x="40" y="22" width="240" height="140" rx="6"/><rect x="125" y="22" width="70" height="56"/>'
            f'<path d="M125 78 A35 35 0 0 0 195 78"/><path d="M62 22 V58 A98 98 0 0 0 258 58 V22"/>'
            f'<circle cx="160" cy="34" r="6"/></g>')
def spot(x, y, fill, r=13, lit=False, label=''):
    g = ' filter="url(#glow)"' if lit else ''
    t = f'<text x="{x}" y="{y+5}" text-anchor="middle" font-family="system-ui,Arial" font-weight="900" font-size="14" fill="#0B0F2A">{label}</text>' if label else ''
    return f'<g{g}><circle cx="{x}" cy="{y}" r="{r}" fill="{fill}" stroke="#fff" stroke-opacity=".5" stroke-width="2"/>{t}</g>'
# half-court grid (Echo, Flash Find): orange cells over a court
def grid(cells):
    out = ['<g>']
    cols, rows, x0, y0, s = 10, 5, 40, 18, 24
    out.append(f'<rect x="{x0-4}" y="{y0-4}" width="{cols*s+8}" height="{rows*s+8}" rx="8" fill="#3a1d07" stroke="#f59e0b" stroke-width="2"/>')
    for r in range(rows):
        for c in range(cols):
            out.append(f'<rect x="{x0+c*s+2}" y="{y0+r*s+2}" width="{s-4}" height="{s-4}" rx="4" fill="#7c3a0a" stroke="#f59e0b" stroke-opacity=".55"/>')
    out.append(f'<g fill="none" stroke="#fde68a" stroke-opacity=".55" stroke-width="2"><circle cx="{x0+cols*s/2}" cy="{y0+rows*s/2}" r="30"/>'
               f'<path d="M{x0+cols*s/2} {y0} V{y0+rows*s}"/><circle cx="{x0+18}" cy="{y0+rows*s/2}" r="10"/></g>')
    for (c, r, fill, label) in cells:
        x, y = x0+c*s+2, y0+r*s+2
        out.append(f'<g filter="url(#glow)"><rect x="{x}" y="{y}" width="{s-4}" height="{s-4}" rx="4" fill="{fill}"/>'
                   f'<text x="{x+(s-4)/2}" y="{y+15}" text-anchor="middle" font-family="system-ui,Arial" font-weight="900" font-size="13" fill="#fff">{label}</text></g>')
    out.append('</g>'); return ''.join(out)
C = {}
# Tempo — speed check on a star field: the target pulses on your beat
rings = ''.join(f'<circle cx="160" cy="88" r="{r}" fill="none" stroke="#FFD23F" stroke-opacity="{o}" stroke-width="3"/>' for r, o in [(62,.15),(48,.3),(34,.55)])
C['tempo'] = svg('tempo', 'Tempo', '#FFD23F', stars(70, 1) + rings +
    '<g filter="url(#glow)"><circle cx="160" cy="88" r="22" fill="#FFD23F"/></g>'
    '<text x="300" y="34" text-anchor="end" font-family="ui-monospace,monospace" font-weight="900" font-size="22" fill="#FFD23F">100 BPM</text>')
# Reactific — colours change on the beat; tap only the red
C['reactific'] = svg('reactific', 'Reactific', '#00D9A5', stars(40, 2) +
    ''.join(spot(x, y, f, 11) for x, y, f in [(70,50,'#22D3EE'),(255,46,'#FFD23F'),(92,118,'#00D9A5'),(240,122,'#a855f7')]) +
    '<g filter="url(#glow)"><circle cx="165" cy="84" r="30" fill="#ff2b3d"/></g>'
    '<g stroke="#fff" stroke-width="3"><path d="M165 44 v18 M165 106 v18 M125 84 h18 M187 84 h18"/></g>'
    '<circle cx="165" cy="84" r="40" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="2" stroke-dasharray="6 6"/>')
# Swipe It — an arrow flashes once; swipe where it was, the way it pointed
C['swipe'] = svg('swipe', 'Swipe It', '#ff2b3d', stars(40, 3) +
    ''.join(f'<rect x="{60+c*52}" y="{28+r*46}" width="40" height="34" rx="8" fill="#fff" fill-opacity=".05" stroke="#fff" stroke-opacity=".12"/>' for c in range(4) for r in range(3)) +
    '<g filter="url(#glow)"><path d="M168 96 h44 v-14 l26 24 l-26 24 v-14 h-44z" fill="#ff2b3d"/></g>'
    '<path d="M96 106 C 130 106, 140 106, 160 106" stroke="#fff" stroke-opacity=".7" stroke-width="5" stroke-linecap="round" stroke-dasharray="2 10"/>')
# Zona — one spot of the 2-1-2 zone lights on every beat
C['zona'] = svg('zona', 'Zona', '#38bdf8', court() + ''.join(spot(x, y, '#38bdf8' if i == 2 else '#1e293b', 14, lit=(i == 2)) for i, (x, y) in enumerate(SPOTS)))
# Zona Roja — spots light in colours; only the red counts
ZR = ['#22D3EE', '#ff2b3d', '#FFD23F', '#1e293b', '#a855f7']
C['zonaroja'] = svg('zonaroja', 'Zona Roja', '#fb7185', court() + ''.join(spot(x, y, ZR[i], 14, lit=(i == 1)) for i, (x, y) in enumerate(SPOTS)))
# Encadena — the chain lights up spot by spot; repeat it back
chain = [SPOTS[3], SPOTS[2], SPOTS[1], SPOTS[4]]
C['encadena'] = svg('encadena', 'Encadena', '#e879f9', court() +
    '<polyline points="' + ' '.join(f'{x},{y}' for x, y in chain) + '" fill="none" stroke="#e879f9" stroke-width="5" stroke-linejoin="round" filter="url(#glow)"/>' +
    ''.join(spot(x, y, '#e879f9' if (x, y) in chain else '#1e293b', 14, lit=(x, y) in chain, label=str(chain.index((x, y)) + 1) if (x, y) in chain else '') for x, y in SPOTS))
# Echo — the sequence lights up on the court; repeat it in order
C['echo'] = svg('echo', 'Echo', '#f97316', grid([(2, 3, '#ea580c', '1'), (6, 1, '#ea580c', '2'), (8, 3, '#ea580c', '3')]))
# Flash Find — find the cell that changed
C['flash'] = svg('flash', 'Flash Find', '#FFD23F', grid([(5, 2, '#eab308', '2')]) +
    '<g stroke="#FFD23F" stroke-width="3" stroke-linecap="round" filter="url(#glow)"><path d="M182 50 l8 -10 M196 64 l12 -2 M168 44 l0 -12"/></g>')
for k, body in C.items():
    open(f'{k}.svg', 'w').write(body)
print(len(C), 'covers')
