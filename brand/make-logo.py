# Regenerates the Gostar Arcade logo files in this folder: python3 make-logo.py
# Gostar Arcade — Pixel Star logo set. Everything is drawn from squares, so it is crisp at any size
# and needs no font. Palette: night navy #0B0F2A, neon magenta #FF2E88, electric cyan #22D3EE,
# arcade yellow #FFD23F, white.
NAVY, MAG, CYAN, YEL, WHITE = '#0B0F2A', '#FF2E88', '#22D3EE', '#FFD23F', '#FFFFFF'
FONT = {  # 5 x 7 pixel letters
 'G': ['01110','10001','10000','10111','10001','10001','01111'],
 'O': ['01110','10001','10001','10001','10001','10001','01110'],
 'S': ['01111','10000','10000','01110','00001','00001','11110'],
 'T': ['11111','00100','00100','00100','00100','00100','00100'],
 'A': ['01110','10001','10001','11111','10001','10001','10001'],
 'R': ['11110','10001','10001','11110','10100','10010','10001'],
 'C': ['01110','10001','10000','10000','10000','10001','01110'],
 'D': ['11110','10001','10001','10001','10001','10001','11110'],
 'E': ['11111','10000','10000','11110','10000','10000','11111'],
 'P': ['11110','10001','10001','11110','10000','10000','10000'],
 'L': ['10000','10000','10000','10000','10000','10000','11111'],
 'Y': ['10001','10001','01010','00100','00100','00100','00100'],
 'H': ['10001','10001','10001','11111','10001','10001','10001'],
 'N': ['10001','11001','10101','10011','10001','10001','10001'],
 'I': ['11111','00100','00100','00100','00100','00100','11111'],
 '.': ['00000','00000','00000','00000','00000','00000','00100'],
 ' ': ['000','000','000','000','000','000','000'],
}
STAR = [  # 15 x 15 pixel star
 '000000010000000',
 '000000111000000',
 '000000111000000',
 '000001111100000',
 '000001111100000',
 '111111111111111',
 '011111111111110',
 '001111111111100',
 '000111111111000',
 '000111111111000',
 '001111101111100',
 '001111000111100',
 '011100000001110',
 '011000000000110',
 '110000000000011',
]
def rects(rows, x0, y0, s, fill, skip=None):
    out = []
    for r, row in enumerate(rows):
        for c, ch in enumerate(row):
            if ch == '1' and not (skip and skip(r, c)):
                out.append(f'<rect x="{x0+c*s}" y="{y0+r*s}" width="{s}" height="{s}" fill="{fill}"/>')
    return ''.join(out)
def word(text, x0, y0, s, fill, gap=1):
    out, x = [], x0
    for ch in text:
        g = FONT[ch]; out.append(rects(g, x, y0, s, fill)); x += (len(g[0]) + gap) * s
    return ''.join(out), x - gap * s
def width(text, s, gap=1):
    return sum((len(FONT[ch][0]) + gap) * s for ch in text) - gap * s
def star(x0, y0, s, glow=True):
    # magenta body, yellow core, cyan highlight pixel: the "Go + star" mark
    CORE = {(6,7),(7,6),(7,7),(7,8),(8,7)}            # a small yellow plus at the heart of the star
    body = rects(STAR, x0, y0, s, MAG, skip=lambda r, c: (r, c) in CORE or (r, c) == (2, 7))
    inner = ''.join(f'<rect x="{x0+c*s}" y="{y0+r*s}" width="{s}" height="{s}" fill="{YEL}"/>' for r, c in CORE)
    hi = f'<rect x="{x0+7*s}" y="{y0+2*s}" width="{s}" height="{s}" fill="{WHITE}"/>'
    g = f'<g filter="url(#glow)">{body}{inner}{hi}</g>' if glow else body + inner + hi
    return g
DEFS = ('<defs><filter id="glow" x="-30%" y="-30%" width="160%" height="160%">'
        '<feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>')
def svg(w, h, body, bg=True, title='Gostar Arcade'):
    back = f'<rect width="{w}" height="{h}" fill="{NAVY}"/>' if bg else ''
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" shape-rendering="crispEdges" role="img" aria-label="{title}">'
            f'<title>{title}</title>{DEFS}{back}{body}</svg>\n')
files = {}
# 1. Primary horizontal: star + GOSTAR (white) / ARCADE (cyan) stacked, tagline in yellow
s = 6; st = 10
w1 = 40 + 15*st + 30 + width('GOSTAR', s) + 40
gw, _ = word('GOSTAR', 40 + 15*st + 30, 42, s, WHITE)
aw, _ = word('ARCADE', 40 + 15*st + 30, 42 + 7*s + 14, s, CYAN)
tw, _ = word('PLAY. CHALLENGE. REPEAT.', 40, 40 + 15*st + 24, 2, YEL)
h1 = 40 + 15*st + 24 + 14 + 30
files['gostar-arcade-logo.svg'] = svg(max(w1, 40 + width('PLAY. CHALLENGE. REPEAT.', 2) + 40), h1, star(40, 40, st) + gw + aw + tw)
# 2. App icon / favicon mark: the star alone on navy with a rounded tile
files['gostar-arcade-mark.svg'] = svg(180, 180, f'<rect x="0" y="0" width="180" height="180" rx="36" fill="{NAVY}"/>' + star(22, 22, 9), bg=False, title='Gostar Arcade mark')
# 3. Concept B — Marquee lockup: star centered above a single-line wordmark (for banners and the lobby header)
s3 = 5; line = 'GOSTAR ARCADE'; lw = width(line, s3); W3 = lw + 80
star3 = star((W3 - 15*8)//2, 30, 8)
wm3, _ = word('GOSTAR', 40, 30 + 15*8 + 26, s3, WHITE)
wm3b, _ = word('ARCADE', 40 + width('GOSTAR ', s3) , 30 + 15*8 + 26, s3, CYAN)
files['gostar-arcade-concept-marquee.svg'] = svg(W3, 30 + 15*8 + 26 + 7*s3 + 34, star3 + wm3 + wm3b)
# 4. Concept C — Light background (for documents and print), navy + magenta
s4 = 6; st4 = 9
g4, _ = word('GOSTAR', 30 + 15*st4 + 24, 34, s4, NAVY)
a4, _ = word('ARCADE', 30 + 15*st4 + 24, 34 + 7*s4 + 12, s4, MAG)
W4 = 30 + 15*st4 + 24 + width('GOSTAR', s4) + 30
files['gostar-arcade-logo-light.svg'] = svg(W4, 34 + 15*st4 + 30, f'<rect width="{W4}" height="{34+15*st4+30}" fill="#FFFFFF"/>' + star(30, 34, st4, glow=False) + g4 + a4, bg=False)
# 5. One-colour (white) for embroidery, stamps and single-ink use
s5 = 6; st5 = 9
def mono(rows, x0, y0, s): return rects(rows, x0, y0, s, WHITE)
g5, _ = word('GOSTAR', 30 + 15*st5 + 24, 34, s5, WHITE)
a5, _ = word('ARCADE', 30 + 15*st5 + 24, 34 + 7*s5 + 12, s5, WHITE)
files['gostar-arcade-logo-mono.svg'] = svg(W4, 34 + 15*st5 + 30, mono(STAR, 30, 34, st5) + g5 + a5)
for name, body in files.items():
    open(name, 'w').write(body)
print('\n'.join(files))
# Transparent versions for use on the website (no navy box behind the logo).
for name in ('gostar-arcade-logo.svg', 'gostar-arcade-concept-marquee.svg'):
    body = open(name).read()
    body = body.replace(f'<rect width="', '<rect data-bg="1" width="', 1)
    import re as _re
    body = _re.sub(r'<rect data-bg="1" width="\d+" height="\d+" fill="#0B0F2A"/>', '', body, count=1)
    open(name.replace('.svg', '-web.svg'), 'w').write(body)
# Compact header lockup: star + stacked wordmark, no tagline, transparent.
sH = 4; stH = 6
gH, _ = word('GOSTAR', 15*stH + 14, 8, sH, WHITE)
aH, _ = word('ARCADE', 15*stH + 14, 8 + 7*sH + 8, sH, CYAN)
WH = 15*stH + 14 + width('GOSTAR', sH) + 4
open('gostar-arcade-header-web.svg', 'w').write(svg(WH, 15*stH + 2, star(0, 1, stH) + gH + aH, bg=False))
