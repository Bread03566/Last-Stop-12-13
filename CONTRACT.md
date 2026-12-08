# The Last Train — implementation contract

Status: fixed for parallel construction. Read PROJECT_BRIEF.md for the full shared specification and PROJECT_PROMPTS.md for your exact role prompt. Only the Lead may change this contract.

## Files and ownership

- Lead: PROJECT_BRIEF.md, CONTRACT.md, index.html, src/app.js, package.json, README.md, tools/serve.js, tools/check-browser.js.
- Story Designer: src/story.js, docs/story-map.md.
- Interface Developer: src/ui.js, styles.css.
- Game-Logic Developer: src/engine.js.
- QA Reviewer: tests/game.test.js, docs/qa-report.md.

Use vanilla HTML/CSS/JavaScript ES modules, no runtime dependencies or build step. Node provides the server and built-in tests. State is memory-only; refresh starts over. Optional effects are omitted from the core release.

## Exact story schema

src/story.js exports named `story`:

```js
{
  title: string,
  startSceneId: 'arrival',
  items: { staff_key: 'Staff key' },
  scenes: {
    [sceneId]: {
      title: string,
      paragraphs: string[],
      ending: null | 'escape' | 'unknown' | 'rescue',
      choices: [{
        id: string, // unique within scene
        label: string,
        target: string, // existing scene ID
        requires: string[],
        grants: string[],
        blockedReason: string
      }]
    }
  }
}
```

This is shape notation, not literal JavaScript. Every field is required. Empty lists are `[]`; absent blocked explanations are `''`. All prose is plain text. Exactly eight IDs: arrival, office, platform, staff_exit, carriage, ending_escape, ending_unknown, ending_rescue. Only the last three are endings, with corresponding ending values and no choices.

The sole collectible is staff_key, granted by an intentional office-related choice. Escape through staff_exit requires it. Explicitly boarding leads to ending_unknown; waiting until dawn leads to ending_rescue. Give clues first. The locked exit has a useful route back. Revisits and repeat grants must remain coherent. All reachable non-ending states have an enabled choice and a route to an ending.

## Engine exports

`createInitialState(story)` returns a fresh `{ sceneId: story.startSceneId, inventory: [] }`.

`applyChoice(story, state, choiceId)` looks up only the current scene's choice, checks all requirements before granting items or navigating, and returns a new state for an available action. Inventory grants are deduplicated. Unknown, blocked, and terminal choices return the original state unchanged. Never mutate story or previous state.

`getViewModel(story, state)` returns exactly:

```js
{
  gameTitle: string,
  sceneId: string,
  sceneTitle: string,
  paragraphs: string[],
  inventoryLabels: string[],
  ending: null | 'escape' | 'unknown' | 'rescue',
  choices: [{ id: string, label: string, enabled: boolean, blockedReason: string }]
}
```

Keep blocked choices visible; enabled choices have blockedReason `''`. Map inventory IDs to item labels. Engine has no DOM, storage, network, audio, or timers. Story data controls all navigation.

## Interface export and application wiring

`renderGame(rootElement, viewModel, { onChoose, onRestart })` is the named export of src/ui.js. onChoose takes a choice ID; onRestart takes no arguments. Render supplied plain text with native buttons, disabled explanations, empty inventory text, visible keyboard focus, and responsive layout. Focus the scene heading after every render. Replace obsolete DOM/listeners; do not import story/engine or change state.

index.html provides `main#app`, styles.css, and module src/app.js. App owns state and imports all three modules. Each render gets a monotonically increasing generation; callbacks from obsolete generations are ignored. Restart creates a fresh initial state and rerenders. No timers or persistence.

## Run and acceptance

`npm start` runs tools/serve.js at http://127.0.0.1:4173. `npm test` runs `node --test`. Server must serve ES modules over HTTP without dependencies. QA owns committed behavior tests and its report. Verify schema, inventory-aware reachability, escape gating through direct engine calls, immutability, idempotent grants, blocked/invalid actions, terminal scenes, and restart. Verify UI/browser behavior where tools allow; explicitly mark unexecuted checks NOT RUN.

Each builder reads its full role prompt, works only in its files, and hands off complete files with implemented behavior, interfaces, actual checks/results, known issues, and integration notes. Report contract requests to Lead before editing interfaces.
