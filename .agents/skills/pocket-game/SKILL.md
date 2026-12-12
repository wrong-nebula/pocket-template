---
name: pocket-game
description: Create, remix, debug and playtest original Clay Pocket games in the pocket-template repository. Use for TypeScript cartridges, homebrew GB/GBC packaging, LCD captures or publication preparation. Excludes edits to the Clay viewer itself.
---

Work in the directory containing cartridge.json and scripts/kit.mjs. If starting from scratch, use the public template at https://github.com/wrong-nebula/pocket-template or the ZIP from https://clay.now/pocket/create.

Read AGENTS.md and sdk/types.d.ts. Keep mechanics and art in the game, leaving the runner and isolation boundary intact. For a remix, preserve credits and fill in the source repository in the parent field. Use npm ci if dependencies are absent.

Establish the smallest playable loop first. Make the objective visible on the first screen. Check that both quick taps and held buttons behave as intended and Start resets all mutable state. Keep the player legible against the background at 160 × 144. Include feedback for actions, a clear end state and an immediate retry. Use original or licensed art and music.

Edit tests/play.json so the trace exercises this game's actions. Run npm test. Inspect the PNGs and report in test-output. Verify a movement or score change caused by input and replay a loss or win where feasible. Set expect to the captured digest for stable checkpoints only after reviewing them. A changing animation alone does not establish that controls work.

For full-device review run npm run dev and open the local preview. Keep dist/game.pocket and dist/cover.png current. For an existing homebrew ROM, follow the ROM section of README.md. State which target you built. A native cartridge runs in Pocket and cannot be flashed to physical hardware.

Summarize controls, generated paths and test evidence. Treat edits, pushing a public repository and publishing a game as separate actions under the user's actual authorization. Never put credentials or private files in a build.
