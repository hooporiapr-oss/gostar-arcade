# Gostar Arcade — brand asset generator (approved identity: neon orbital star).
# Builds every logo variant as clean vector SVG from one master geometry, plus PNG exports.
#   python3 make-brand.py          -> SVG files in this folder (and PNGs with --png)
# Lettering: an open-licence bold italic face (fonts/, SIL OFL) converted to outlines, so the
# logo never depends on an installed font.
import math, sys, os
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

NAVY, MAG, CYAN, WHITE, YEL = '#0B0F2A', '#FF2D9B', '#00DFFF', '#FFFFFF', '#FFD734'
HERE = os.path.dirname(os.path.abspath(__file__))
F900 = TTFont(os.path.join(HERE, 'fonts/exo-2-latin-900-italic.woff2'))
F800 = TTFont(os.path.join(HERE, 'fonts/exo-2-latin-800-italic.woff2'))

def text_path(font, text, x, y, size, track=0.0, stretch=1.0):
    """Outline `text` with its baseline at (x, y). Returns (path d, advance width)."""
    upm = font['head'].unitsPerEm; s = size / upm
    cmap = font.getBestCmap(); gs = font.getGlyphSet(); hmtx = font['hmtx']
    pen = SVGPathPen(gs); cx = 0.0
    for ch in text:
        g = cmap.get(ord(ch))
        if g is None: continue
        t = TransformPen(pen, (s * stretch, 0, 0, -s, x + cx, y))
        gs[g].draw(t)
        cx += hmtx[g][0] * s * stretch + track * size
    return pen.getCommands(), cx - track * size

# ---------- the mark: star + orbital ring + gaming cross ----------
def star_pts(cx, cy, R, r, rot):
    pts = []
    for i in range(10):
        a = math.radians(rot - 90 + i * 36); rr = R if i % 2 == 0 else r
        pts.append((cx + rr * math.cos(a), cy + rr * math.sin(a)))
    return pts
def poly(pts): return 'M' + ' L'.join(f'{x:.1f} {y:.1f}' for x, y in pts) + ' Z'
def cross(cx, cy, s, rot):
    a, b = s * 0.36, s       # arm half-width, half-length
    d = (f'M{-a} {-b} H{a} V{-a} H{b} V{a} H{a} V{b} H{-a} V{a} H{-b} V{-a} H{-a} Z')
    return f'<path d="{d}" transform="translate({cx} {cy}) rotate({rot})" fill="{YEL}" stroke="{YEL}" stroke-width="{s*0.28:.1f}" stroke-linejoin="round"/>'

def mark(cx, cy, size, mode='color', glow=True, uid='m'):
    """size = star outer radius. mode: color | white | navy | light"""
    R, r, rot = size, size * 0.47, -9
    sw = size * 0.17                        # tube width of the neon star
    st = star_pts(cx, cy, R, r, rot)
    ox, oy, orx, ory, orot = cx + size * 0.08, cy + size * 0.12, size * 1.22, size * 0.42, -24
    osw = size * 0.13
    col = {'color': (MAG, CYAN, YEL, f'url(#{uid}sf)'), 'light': (MAG, '#00A9C9', '#E8B400', f'url(#{uid}sf)'),
           'white': (WHITE, WHITE, WHITE, 'none'), 'navy': (NAVY, NAVY, NAVY, 'none')}[mode]
    smag, scy, syel, fill = col
    g = f' filter="url(#{uid}g)"' if glow else ''
    # orbit: the full ring behind the star, then its lower-left (front) arc drawn again on top
    ring = (f'<ellipse cx="{ox:.1f}" cy="{oy:.1f}" rx="{orx:.1f}" ry="{ory:.1f}" transform="rotate({orot} {ox:.1f} {oy:.1f})" '
            f'fill="none" stroke="{scy}" stroke-width="{osw:.1f}"/>')
    t0, t1 = math.radians(25), math.radians(205)     # front half: from right-bottom round to left
    def ep(t):
        x, y = orx * math.cos(t), ory * math.sin(t); a = math.radians(orot)
        return ox + x * math.cos(a) - y * math.sin(a), oy + x * math.sin(a) + y * math.cos(a)
    (x0, y0), (x1, y1) = ep(t0), ep(t1)
    front = (f'<path d="M{x0:.1f} {y0:.1f} A{orx:.1f} {ory:.1f} {orot} 0 1 {x1:.1f} {y1:.1f}" fill="none" '
             f'stroke="{scy}" stroke-width="{osw:.1f}" stroke-linecap="round"/>')
    body = (f'<path d="{poly(st)}" fill="{fill}" stroke="{smag}" stroke-width="{sw:.1f}" stroke-linejoin="round"/>')
    hi = ''
    if mode in ('color', 'light'):
        tx, ty = st[0]
        hi = f'<path d="M{tx-size*0.05:.1f} {ty+size*0.12:.1f} L{tx-size*0.09:.1f} {ty+size*0.32:.1f}" stroke="#fff" stroke-width="{size*0.07:.1f}" stroke-linecap="round" opacity=".9"/>'
    cr = cross(cx - size * 0.02, cy + size * 0.06, size * 0.27, rot)
    if mode in ('white', 'navy'):
        cr = cr.replace(f'fill="{YEL}" stroke="{YEL}"', f'fill="{syel}" stroke="{syel}"')
    elif mode == 'light':
        cr = cr.replace(YEL, syel)
    return f'<g{g}>{ring}{body}{hi}{cr}{front}</g>'

def defs(uid, strength=1.0):
    return (f'<linearGradient id="{uid}sf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF6FBE"/><stop offset="1" stop-color="#D01377"/></linearGradient>'
            f'<filter id="{uid}g" x="-40%" y="-40%" width="180%" height="180%" color-interpolation-filters="sRGB">'
            f'<feGaussianBlur in="SourceGraphic" stdDeviation="{6*strength}" result="b1"/>'
            f'<feGaussianBlur in="SourceGraphic" stdDeviation="{16*strength}" result="b2"/>'
            f'<feMerge><feMergeNode in="b2"/><feMergeNode in="b1"/><feMergeNode in="SourceGraphic"/></feMerge></filter>')

def wordmark(x, y, size, c1=WHITE, c2=CYAN, glow=True, uid='m', tagline=True, tag_col=YEL, dash=MAG, center=False, width_hint=None):
    d1, w1 = text_path(F900, 'GOSTAR', 0, 0, size, track=0.02, stretch=1.12)
    d2, w2 = text_path(F900, 'ARCADE', 0, 0, size, track=0.02, stretch=1.12)
    w = max(w1, w2)
    off = (lambda wi: (w - wi) / 2) if center else (lambda wi: 0)
    lead = size * 0.86
    g = f' filter="url(#{uid}w)"' if glow else ''
    out = (f'<g{g}><path d="{d1}" fill="{c1}" transform="translate({x + off(w1):.1f} {y:.1f})"/>'
           f'<path d="{d2}" fill="{c2}" transform="translate({x + off(w2) - (0 if center else size*0.18):.1f} {y + lead:.1f})"/></g>')
    h = lead
    if tagline:
        ts = size * 0.26
        dt, wt = text_path(F800, 'PLAY. CHALLENGE. REPEAT.', 0, 0, ts, track=0.22, stretch=1.0)
        ty = y + lead + size * 0.52
        tx = x + (w - wt) / 2 - (0 if center else size * 0.1)
        dl = size * 0.42
        out += (f'<g{g}><path d="{dt}" fill="{tag_col}" transform="translate({tx:.1f} {ty:.1f})"/>'
                f'<rect x="{tx - dl - size*0.18:.1f}" y="{ty - ts*0.45:.1f}" width="{dl:.1f}" height="{size*0.045:.1f}" rx="{size*0.02:.1f}" fill="{dash}"/>'
                f'<rect x="{tx + wt + size*0.18:.1f}" y="{ty - ts*0.45:.1f}" width="{dl:.1f}" height="{size*0.045:.1f}" rx="{size*0.02:.1f}" fill="{dash}"/></g>')
        h = lead + size * 0.52
    return out, w, h

def wdefs(uid):
    return (f'<filter id="{uid}w" x="-10%" y="-30%" width="120%" height="160%" color-interpolation-filters="sRGB">'
            f'<feGaussianBlur in="SourceGraphic" stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>')

def doc(w, h, body, uid, bg=None, title='Gostar Arcade', glow=True, extra_defs=''):
    back = f'<rect width="{w}" height="{h}" fill="{bg}"/>' if bg else ''
    grad = (f'<linearGradient id="{uid}sf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF6FBE"/><stop offset="1" stop-color="#D01377"/></linearGradient>')
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w:.0f} {h:.0f}" width="{w:.0f}" height="{h:.0f}" role="img" aria-label="{title}">'
            f'<title>{title}</title><defs>{defs(uid) if glow else grad}{wdefs(uid) if glow else ""}{extra_defs}</defs>{back}{body}</svg>\n')

FILES = {}
def horizontal(name, bg, glow, mode='color', c1=WHITE, c2=CYAN, tag=True, tagc=YEL, dash=MAG):
    S = 150
    wm, ww, wh = wordmark(0, 0, S, c1, c2, glow, 'h', tag, tagc, dash)
    W = 60 + 330 + 30 + ww + 150; H = 70 + max(300, S * 0.75 + wh) + 90
    body = mark(60 + 165, H / 2 - 8, 132, mode, glow, 'h') + f'<g transform="translate({60+330+30} {H/2 - wh/2 + S*0.62:.1f})">{wm}</g>'
    FILES[name] = doc(W, H, body, 'h', bg, glow=glow)
def header(name, glow=True):
    S = 64
    wm, ww, wh = wordmark(0, 0, S, WHITE, CYAN, glow, 'k', tagline=False)
    W = 10 + 128 + 12 + ww + 30; H = 136
    top = (H - (S * 0.72 + wh)) / 2 + S * 0.72      # cap height + line gap, centred
    FILES[name] = doc(W, H, mark(10 + 64, H / 2, 52, 'color', glow, 'k') + f'<g transform="translate({10+128+12} {top:.1f})">{wm}</g>', 'k', glow=glow)
def centered(name, bg, glow, mode='color', c1=WHITE, c2=CYAN, tagc=YEL, dash=MAG):
    S = 130
    wm, ww, wh = wordmark(0, 0, S, c1, c2, glow, 'c', True, tagc, dash, center=True)
    W = max(ww + 320, 820); H = 40 + 330 + 40 + wh + 110
    body = mark(W / 2, 40 + 160, 140, mode, glow, 'c') + f'<g transform="translate({(W-ww)/2:.1f} {40+330+40+S*0.66:.1f})">{wm}</g>'
    FILES[name] = doc(W, H, body, 'c', bg, glow=glow)
def app_icon(name, size=1024, glow=True):
    pad = size * 0.06; rx = size * 0.2
    body = (f'<rect x="{pad:.0f}" y="{pad:.0f}" width="{size-2*pad:.0f}" height="{size-2*pad:.0f}" rx="{rx:.0f}" fill="{NAVY}" '
            f'stroke="{CYAN}" stroke-width="{size*0.022:.0f}"{" filter=\"url(#ag)\"" if glow else ""}/>' + mark(size * 0.49, size * 0.5, size * 0.27, 'color', glow, 'a'))
    FILES[name] = doc(size, size, body, 'a', glow=glow, title='Gostar Arcade app icon')
def favicon(name):
    # simplified for 16–32 px: thicker strokes, no highlight, no glow, navy tile
    s = 64
    body = (f'<rect width="{s}" height="{s}" rx="14" fill="{NAVY}"/>' + mark(31, 33, 20, 'color', False, 'f')
            .replace('stroke-width="3.4"', 'stroke-width="5"'))
    FILES[name] = doc(s, s, body, 'f', glow=False, title='Gostar Arcade')
def mark_only(name, glow=True, mode='color'):
    FILES[name] = doc(400, 360, mark(200, 182, 132, mode, glow, 'o'), 'o', glow=glow, title='Gostar Arcade mark')


def intro():
    S = 130
    wm, ww, wh = wordmark(0, 0, S, WHITE, CYAN, True, 'i', True, center=True)
    W = max(ww + 320, 820); H = 40 + 330 + 40 + wh + 110
    css = ('<style>'
           '.m,.w,.t{transform-box:fill-box;transform-origin:center}'
           '.w{animation:up .7s .45s ease-out both}.t{animation:fade .6s .9s ease-out both}'
           '.m{animation:pop 1s cubic-bezier(.2,1.4,.4,1) both, glow 2.4s 1.2s ease-in-out infinite}'
           '@keyframes pop{0%{opacity:0;transform:scale(.3) rotate(-25deg)}100%{opacity:1;transform:none}}'
           '@keyframes up{0%{opacity:0;transform:translateY(30px)}100%{opacity:1;transform:none}}'
           '@keyframes fade{0%{opacity:0}100%{opacity:1}}'
           '@keyframes glow{0%,100%{filter:brightness(1)}50%{filter:brightness(1.12)}}'
           '@media (prefers-reduced-motion:reduce){.m,.w,.t{animation:none!important}}</style>')
    body = (f'<g class="m">{mark(W / 2, 40 + 160, 140, "color", True, "i")}</g>'
            f'<g class="w"><g transform="translate({(W-ww)/2:.1f} {40+330+40+S*0.66:.1f})">{wm}</g></g>')
    # the tagline is the last group of the wordmark: give it its own class
    k = body.rfind('<g filter="url(#iw)"><path')
    body = body[:k] + '<g class="t">' + body[k:].replace('</g></g></g>', '</g></g></g></g>', 1)
    return doc(W, H, body, 'i', extra_defs=css, title='Gostar Arcade')

def build():
    # Master and digital logos
    horizontal('gostar-arcade-logo-master.svg', None, False)                 # clean vector master (no glow, transparent)
    horizontal('gostar-arcade-logo.svg', NAVY, True)                          # primary, dark background, neon
    horizontal('gostar-arcade-logo-transparent.svg', None, True)              # primary neon, transparent
    horizontal('gostar-arcade-logo-light.svg', '#FFFFFF', False, 'light', NAVY, MAG, NAVY, CYAN)  # light background
    horizontal('gostar-arcade-logo-mono-white.svg', None, False, 'white', WHITE, WHITE, True, WHITE, WHITE)
    horizontal('gostar-arcade-logo-mono-navy.svg', None, False, 'navy', NAVY, NAVY, True, NAVY, NAVY)
    header('gostar-arcade-header.svg')
    centered('gostar-arcade-centered.svg', None, True)
    centered('gostar-arcade-centered-dark.svg', NAVY, True)
    centered('gostar-arcade-centered-light.svg', '#FFFFFF', False, 'light', NAVY, MAG, NAVY, CYAN)
    mark_only('gostar-arcade-mark.svg')
    mark_only('gostar-arcade-mark-mono-white.svg', False, 'white')
    app_icon('gostar-arcade-app-icon.svg')
    favicon('favicon.svg')

    # Social: profile (square) and banners (X/LinkedIn 1500x500, YouTube 2560x1440 with the centre safe area)
    def social_banner(name, W, H, scale):
        wm, ww, wh = wordmark(0, 0, 150 * scale, WHITE, CYAN, True, 's', True)
        gw = 330 * scale + 30 * scale + ww; x0 = (W - gw) / 2; y0 = H / 2
        grid = ''.join(f'<path d="M0 {y} H{W}" stroke="#fff" stroke-opacity=".04"/>' for y in range(0, H, 40)) + \
               ''.join(f'<path d="M{x} 0 V{H}" stroke="#fff" stroke-opacity=".04"/>' for x in range(0, W, 40))
        glowbg = (f'<radialGradient id="sbg" cx="50%" cy="40%" r="70%"><stop offset="0" stop-color="{MAG}" stop-opacity=".25"/>'
                  f'<stop offset=".6" stop-color="{NAVY}"/></radialGradient>')
        body = (f'<rect width="{W}" height="{H}" fill="url(#sbg)"/>{grid}' + mark(x0 + 165 * scale, y0 - 8 * scale, 132 * scale, 'color', True, 's') +
                f'<g transform="translate({x0 + 360*scale:.1f} {y0 - wh/2 + 150*scale*0.62:.1f})">{wm}</g>')
        FILES[name] = doc(W, H, body, 's', NAVY, extra_defs=glowbg)
    social_banner('social-banner-1500x500.svg', 1500, 500, 0.95)
    social_banner('social-banner-youtube-2560x1440.svg', 2560, 1440, 1.25)
    app_icon('social-profile-1080.svg', 1080)

    FILES['gostar-arcade-intro.svg'] = intro()
    for n, b in FILES.items():
        open(os.path.join(HERE, n), 'w').write(b)
    print(len(FILES), 'SVG files')

    # PNG exports (rendered by a headless browser so the glow matches the screen exactly)
    if '--png' in sys.argv:
        from playwright.sync_api import sync_playwright
        os.makedirs(os.path.join(HERE, 'png'), exist_ok=True)
        jobs = [('gostar-arcade-logo.svg', 1), ('gostar-arcade-logo-transparent.svg', 1), ('gostar-arcade-logo-master.svg', 1),
                ('gostar-arcade-header.svg', 2), ('gostar-arcade-centered.svg', 1), ('gostar-arcade-logo-light.svg', 1),
                ('gostar-arcade-logo-mono-white.svg', 1), ('gostar-arcade-logo-mono-navy.svg', 1), ('gostar-arcade-mark.svg', 2),
                ('social-banner-1500x500.svg', 1), ('social-banner-youtube-2560x1440.svg', 1), ('social-profile-1080.svg', 1)]
        icons = [('gostar-arcade-app-icon.svg', 1024, 'app-icon-1024.png'), ('gostar-arcade-app-icon.svg', 512, 'app-icon-512.png'),
                 ('gostar-arcade-app-icon.svg', 192, 'app-icon-192.png'), ('gostar-arcade-app-icon.svg', 180, 'apple-touch-icon.png'),
                 ('favicon.svg', 32, 'favicon-32.png'), ('favicon.svg', 16, 'favicon-16.png')]
        with sync_playwright() as p:
            b = p.chromium.launch()
            def shot(svgname, out, w=None, h=None, scale=1):
                src = open(os.path.join(HERE, svgname)).read()
                import re
                m = re.search(r'viewBox="0 0 (\d+) (\d+)"', src); vw, vh = int(m.group(1)), int(m.group(2))
                w = w or vw; h = h or vh
                pg = b.new_page(viewport={'width': w, 'height': h}, device_scale_factor=scale)
                pg.set_content(f'<html><body style="margin:0;background:transparent">{src.replace(f"width=\"{vw}\" height=\"{vh}\"", f"width=\"{w}\" height=\"{h}\"")}</body></html>')
                pg.screenshot(path=os.path.join(HERE, 'png', out), omit_background=True, clip={'x': 0, 'y': 0, 'width': w, 'height': h}); pg.close()
            for n, sc in jobs: shot(n, n.replace('.svg', '.png'), scale=sc)
            for n, px, out in icons: shot(n, out, px, px)
            b.close()
        from PIL import Image
        Image.open(os.path.join(HERE, 'png', 'favicon-32.png')).save(os.path.join(HERE, 'favicon.ico'), sizes=[(16, 16), (32, 32)])
        print('PNG exports done')


if __name__ == '__main__':
    build()
