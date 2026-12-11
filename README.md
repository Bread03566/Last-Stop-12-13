# Unwritten Paths

Unwritten Paths is an interactive fiction project for stories across different genres. Its playable demo, **The Last Train**, is a short mystery set at an empty Manila railway station at 12:13 AM. Explore five connected locations, find a staff key, and choose one of three endings. Mild suspense, with no graphic content.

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

Read the scene and select a choice. Tab moves through available controls; Enter or Space activates a focused button. Disabled choices include an explanation of the missing requirement. Inventory appears alongside the story. After moving or restarting, focus moves to the scene heading.

Restart is available throughout the game and clears the inventory. Refreshing the page also starts a new game. There is no save/resume feature. Endings have no further story choices; use Restart to explore another route.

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

Playwright is a development-only tool and is not required to run the game or Node tests. The browser check covers all endings at both viewport widths, blocked-exit recovery, keyboard activation, focus, restart, refresh, and obsolete clicks. It saves an opening screenshot in the system temporary directory.

For a manual browser check, follow every route in the spoiler guide, try the staff exit without the key, recover and escape, and restart both after collecting the key and at each ending. Check keyboard focus, repeated clicks/restarts, and layouts at 360px and 1280px. Watch the browser console for errors.

## File layout

```text
index.html              Page and module entry point
styles.css              Responsive presentation
src/app.js              State ownership, callbacks, restart
src/story.js            Authored scenes and choice data
src/engine.js           Pure transitions and view-model generation
src/ui.js               DOM renderer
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

Run the tests and replay affected routes. The renderer and engine consume the data without scene-specific rules. No animation, audio, or artwork is needed for complete gameplay.
