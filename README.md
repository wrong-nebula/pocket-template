# Pocket game kit

Build a game with an agent and play it on [Clay Pocket](https://clay.now/pocket). The three included games are original, short playable starting points.

## First cartridge

Choose **Use this template** on GitHub, open the new project in a coding agent and give it an idea.

> Use $pocket-game to make an evening fishing game. A casts and reels. Let me catch three different fish before nightfall. Add a tiny victory tune, test the controls and show me the screenshots.

Agents can also start by reading AGENTS.md. The skill is included in .agents/skills/pocket-game. No global installation or API key is needed.

Use Node 20 or newer. Cloudstep is the default. From an unedited template choose another starter with npm run start.
 
```sh
npm ci
npm run start -- mosslight
npm test
npm run dev
```

| Starter | Loop |
| --- | --- |
| cloudstep | Jump across rooftops, collect gems and reach the flag |
| slipstream | Steer, boost and brake through traffic |
| mosslight | Find the glowing seeds before the clock runs out |

Open http://127.0.0.1:4179 and select **Play on Chromatic**. The preview opens the online viewer with the cartridge in the URL fragment. The server does not receive the fragment. Avoid sharing that URL or using it on a shared browser for private work. You can also drop dist/game.pocket into Pocket directly.

## Edit and test

Edit src/game.ts and cartridge.json. The first frame is the cover unless you specify coverFile pointing to a 160 × 144 PNG under 55 KB. See sdk/types.d.ts and games/shared.ts for the drawing, input and audio API. See AGENTS.md for the runtime limits.

```ts
let x = 75
export default function frame(p: Pocket) {
  if (p.pressed('Right')) x = Math.min(150, x + 1)
  if (p.pressed('Left')) x = Math.max(0, x - 1)
  if (p.tapped('A')) p.tone(660, 90)
  if (p.tapped('Start')) x = 75
  p.clear('#201934')
  p.rect(x, 68, 10, 10, '#beef64')
}
```

- npm run build creates dist/game.pocket and dist/cover.png.
- npm test checks TypeScript and runs your play trace against an idle control in the same interpreter as the browser. Each step in tests/play.json has frames, keys and an optional expect pixel digest. Inspect test-output for images and JSON. The smoke test checks visible changes. It cannot prove that a game is winnable.
- npm run dev serves the local build page. Rebuild after edits. The SDK is local to this project.

## Homebrew ROMs

A native TypeScript cartridge is a Pocket game. For a physical Game Boy Color target, build your own homebrew ROM with [GBDK](https://gbdk.org/) or another compatible tool. Set romFile in cartridge.json to a relative .gb or .gbc path and run npm test. The harness uses Boytacean for this target. Adjust the trace for the boot screen and game. You can also test one file with npm run rom -- path/to/game.gbc. Packaged homebrew is limited to 256 KiB. Local unwrapped ROM playback on the site has a separate 8 MiB limit. Only distribute ROMs you have permission to publish.

## Publish or remix

1. Choose a unique slug. For a remix, set parent to the original owner/repository and retain the author's credits and license. Check that reuse is permitted.
2. Run npm test. Review dist/game.pocket, including its embedded code or ROM. Commit the project and both dist files to the default branch of your own public GitHub repository.
3. Run npm run publish to check the pushed file against your tested local build. Open the review link, sign into Clay with the same GitHub account, confirm your rights and select Publish. A public repository alone does not list a cartridge.
4. Share your Pocket URL. Republish the same repo and slug to update it. Older builds have separate revision links. The owner can remove the listing and its versions from the game details.

The library stores a copy of each published build. Keep your own source and backups. No Clay session token is needed in the repository.

## Starter reuse

You can copy, modify and share the original starter code and artwork included in this kit to create and publish your own Pocket games. This permission covers the starter files only. Dependencies have their own licenses. Add your own terms for any new game content you create.
