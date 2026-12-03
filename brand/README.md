# Gostar Arcade — brand guidelines

Approved identity (December 3, 2026): **neon orbital star**. Domain: **gostararcade.com**.
Tagline: **PLAY. CHALLENGE. REPEAT.** — Spanish: JUEGA. RETA. REPITE.

The pixel-star logo is retired and must not be used.

## The mark

A neon magenta star, an electric cyan orbital ring passing behind the star at the top and in front of it at
the bottom, a yellow gaming cross at the centre, and a white highlight on the top point. GOSTAR in white
and ARCADE in cyan, set in a bold modern italic and converted to outlines.

## Files

| File | Use |
| --- | --- |
| gostar-arcade-logo-master.svg | Clean vector master: no glow, transparent. Start every new layout from this. |
| gostar-arcade-logo.svg | Primary horizontal logo with neon glow, on navy |
| gostar-arcade-logo-transparent.svg | Primary horizontal with glow, transparent (dark backgrounds only) |
| gostar-arcade-header.svg | Compact website header (no tagline) |
| gostar-arcade-centered.svg / -dark / -light | Centered logo: transparent, on navy, on white |
| gostar-arcade-logo-light.svg | Horizontal logo for white backgrounds (no glow) |
| gostar-arcade-logo-mono-white.svg / -mono-navy.svg | One-colour versions: stamps, embroidery, single-ink print |
| gostar-arcade-mark.svg / -mark-mono-white.svg | The star alone |
| gostar-arcade-app-icon.svg | App icon (rounded square, cyan neon border) |
| favicon.svg, favicon.ico | Browser tab icon (simplified for 16–32 px) |
| gostar-arcade-intro.svg | Animated logo introduction (sign-in and loading screens); still with reduced motion |
| social-profile-1080.svg | Social profile picture |
| social-banner-1500x500.svg | Social header banner |
| social-banner-youtube-2560x1440.svg | YouTube channel art (logo inside the centre safe area) |
| png/ | PNG exports of the above, transparent where the SVG is: app icons 1024/512/192, apple-touch-icon 180, favicons 32/16 |

Regenerate everything with `python3 make-brand.py --png` (and the game covers with `python3 ../covers/make-covers.py`).
The lettering uses an open-licence font (fonts/, SIL Open Font License, see fonts/OFL.txt), converted to outlines.

## Colour

| Role | Hex |
| --- | --- |
| Navy (backgrounds) | #0B0F2A |
| Magenta (star, primary accent) | #FF2D9B |
| Cyan (ring, ARCADE) | #00DFFF |
| White (GOSTAR, text) | #FFFFFF |
| Arcade yellow (cross, tagline, scores) | #FFD734 |

Star body shading uses #FF6FBE → #D01377. On white backgrounds the ring uses #00A9C9 and the cross #E8B400
for contrast.

## Use

- Neon glow only on screens. Print, embroidery and documents use the master, light or one-colour versions.
- Keep clear space around the logo equal to the height of the yellow cross ×2.
- Minimum sizes: horizontal logo 120 px wide; app icon / favicon from 16 px (use favicon.svg below 48 px).
- Never stretch, recolour, outline, rotate, or put the glow logo on a light background.
- Game covers: one per game, drawn from the game's real screen, star badge top-left, title in the brand italic.
- Pure video games: no cognitive, clinical, therapy, rehabilitation or brain-training claims.
- Spanish first, English always available. Reduced motion respected; nothing flashes faster than three times a second.
- Do not use other brands' colours or names inside Gostar Arcade (Ritnome's conga warm-up is credited to Ritnome).
