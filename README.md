# Unwritten Paths

Unwritten Paths is an anthology of interactive stories. In **The Last Train**, a side-scrolling mystery, you wake on a bench in an empty Manila railway station at 12:13 AM. Explore five connected spaces, find a staff key, and discover three endings.

The project includes the ECC assistant catalog and portable Markdown bundles. See the [ECC installation and reuse guide](docs/ecc/README.md).

Additional design and animation skills are documented in the [design-skills guide](docs/design/README.md), with a [reusable prompt for Codex or Antigravity](docs/design/PROJECT_PROMPT.md).

## Run

Prerequisite: Node.js 20 or newer and a modern browser. No dependency installation, API keys, accounts, or build step is required.

From this directory:

```sh
npm start
```

Open http://127.0.0.1:4173 in your browser. Keep the terminal running; press Ctrl+C to stop the server. If PowerShell blocks npm.ps1, use `npm.cmd start` (or `node tools/serve.js`). To choose another port in PowerShell: `$env:PORT = '4174'`, then run the start command and open that port.

Serve the game over HTTP; opening index.html with file:// may prevent ES modules from loading.

## Play

Press **E** to stand, then check your phone. Walk with **Left/Right** or **A/D**, or hold the on-screen arrow buttons. Press **E**, tap the object prompt, or use **Interact** when near an object or door. Advance dialogue with **E** or its **Continue** button. Use **Tab** and **Enter** or **Space** to operate focused buttons. Boarding and waiting for dawn each require confirmation.

Audio starts after your first interaction. **Mute audio** silences the soundscape, and captions carry the story and sound cues. **Restart** clears the current journey. Reloading the page also starts a fresh game.

Checking the phone shows its screen on the left, and reading the night log opens the book there. Use **Continue** or **E** to read the next entry. Picking up a new item shows an animated notice and adds it to **Pockets**. After the final dialogue, **The End** explains what happened and offers **Play again**.

The pixel art, sprite animation, sound effects, and music were created for this demo. Art is drawn in Canvas 2D, and audio is synthesized locally with Web Audio. PA and character dialogue appear as captions with sound cues.

All three endings and the recovery route from the locked exit are documented in [the spoiler route guide](docs/story-map.md).

## Test

```sh
npm test
```

Equivalent: `node --test` (or `npm.cmd test` in PowerShell). Tests use Node's built-in runner. See [the QA report](docs/qa-report.md) for commands, observed results, browser coverage, and any checks that were not run.

An optional headless browser check is included for environments that already have Playwright Core and its Chromium browser installed. With the server running, pass the package's absolute directory:

```sh
node tools/check-browser.js "C:/path/to/node_modules/playwright-core"
```

Playwright is used for development checks. The game and Node tests run without it. The browser check covers gameplay routes, keyboard and touch controls, and responsive layouts. See the QA report for current coverage and screenshot locations.

For a manual browser check, follow every route in the spoiler guide, try the staff exit without the key, recover and escape, and restart both after collecting the key and at each ending. Check keyboard focus, repeated clicks/restarts, and layouts at 360px and 1280px. Watch the browser console for errors.

## File layout

```text
index.html              Page and module entry point
styles.css              Responsive presentation
src/app.js              Movement, state ownership, scene timing, restart
src/story.js            Authored scenes, choices, dialogue, and captions
src/engine.js           Pure transitions and view-model generation
src/locations.js        Physical rooms, hotspots, and action bindings
src/renderer.js         Original pixel backgrounds, sprites, and animation
src/audio.js            Local sound synthesis and music
src/ui.js               Accessible controls, dialogue, and captions
tools/serve.js          Dependency-free local HTTP server
tools/check-browser.js  Optional browser acceptance checks
tests/game.test.js      Automated contract and gameplay checks
docs/story-map.md       Spoiler routes and story branches
docs/qa-report.md       Independent QA evidence
PROJECT_BRIEF.md        Full shared specification
CONTRACT.md             Fixed schema, interfaces, and file ownership
PROJECT_PROMPTS.md      Original prompt pack
```

## Extend the story

The delivered version intentionally has exactly eight scenes. To expand it, first update the scope and scene-ID expectations in the brief, contract, and tests. Add a scene in `src/story.js` with `title`, `paragraphs`, `ending`, and `choices`. Every choice needs a unique local `id`, `label`, existing `target`, `requires`, `grants`, and `blockedReason`. Use empty arrays and an empty string where appropriate. Connect it from another scene; give every reachable non-ending state an enabled action and a route to an ending. Ending scenes have empty choices. Keep prose plain text and item references consistent with `story.items`.

Bind the new choice IDs to world objects in `src/locations.js`, add their room art, and replay the affected routes alongside the engine tests.
