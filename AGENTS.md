# Building a Pocket cartridge

The project skill is in .agents/skills/pocket-game/SKILL.md. Agents that do not load skills can follow these steps directly.

- Work in src/game.ts. Its default synchronous function receives a Pocket object once per frame at about 60 Hz. Keep state in module variables and redraw the 160 × 144 screen from scratch every frame. The origin is top left. Use pressed for held buttons and tapped for edges. See sdk/types.d.ts.
- Use six-digit hex colors, integer positions and short ASCII labels. Text is a 3 × 5 uppercase font with four-pixel advance per scale unit. Sprites are arrays of strings. Characters absent from the palette are transparent.
- The QuickJS guest has no DOM, network, timers, storage, Node APIs or host imports. Bundle local helpers at build time. Use p.frame for time and a seeded generator for repeatability. Budget 2,048 commands, four tones per frame, 128K characters of bundled code and 12 MiB guest memory. Avoid repeated full-screen fills.
- A starts or acts, B is secondary, the D-pad moves, Start restarts. Update cartridge.json with the real controls, title, genre, accent color and unique lowercase slug. Preserve existing edits when choosing a starter. Use only assets you can share.
- Run npm ci and npm test. Edit tests/play.json to test the new loop, then review test-output/*.png and report.json. Use npm run dev for a real-device preview in the web player.
- The build artifacts in dist/game.pocket and dist/cover.png belong in the creator's repository. Keep node_modules, local test data, credentials and private ROMs out of it. Publication is a separate action.
