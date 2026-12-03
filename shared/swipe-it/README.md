# Swipe It — shared-library pilot (v1.0.0)

One maintained source for Swipe It, built into each brand's page.

- `swipe-it.template.html` — the game (the only place gameplay is edited)
- `brands/gostar-arcade.json`, `brands/reaction-velocity.json` — brand settings: title, names, back-button labels, and three feature flags (`arcadeHead`, `comfort`, `institutional`)
- `VERSION` — release number (bump on every gameplay change)
- `build.js` — `node shared/swipe-it/build.js gostar-arcade vr-swipe-it.html`

Pilot status: preview only. Today's two pages are reproduced byte-for-byte (checked by the tests), so adopting it changes nothing for players. No production repo was restructured and no database was touched. Reaction Velocity's copy lives in its own repo; `reference/` holds a snapshot of it for the test.

Next steps if approved: turn Comfort mode and the 60 BPM institutional preset on for Gostar Arcade too (one setting each), then repeat the pattern for the other shared games.
