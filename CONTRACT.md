# The Last Train — implementation contract

This contract governs the side-scrolling demo. PROJECT_BRIEF.md and PROJECT_PROMPTS.md record the original text-demo brief.

## Files and ownership

- Lead: CONTRACT.md, index.html, src/app.js, package.json, README.md, tools/serve.js.
- Story Designer: src/story.js, docs/story-map.md.
- Interface Developer: src/ui.js, src/locations.js, src/renderer.js, styles.css.
- Sound Designer: src/audio.js.
- Game-Logic Developer: src/engine.js.
- QA Reviewer: tests/game.test.js, tools/check-browser.js, docs/qa-report.md.

Use vanilla HTML/CSS/JavaScript ES modules with Canvas 2D and Web Audio. The game has no runtime dependencies or build step. Node provides the server and built-in tests. State is memory-only and refresh starts over.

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

`src/story.js` separately exports `moments` for object inspections, dialogue, captions, and short ending beats. These lines are plain text. They do not change the graph or inventory rules.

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

Keep blocked choices in the view model and give enabled choices blockedReason `''`. Map inventory IDs to item labels. Engine has no DOM, storage, network, audio, or timers. Story data controls all navigation.

## Interface export and application wiring

`createInterface(rootElement)` in src/ui.js mounts the scene view, caption and dialogue regions, pockets indicator, and native controls. The phone and logbook views show the current draft or entry alongside the corresponding dialogue. A newly awarded inventory item triggers visible and announced pickup feedback. After the final dialogue, show the ending summary and a Play again control. Focus the ending heading there, the scene heading after navigation or restart, and the dialogue action when a page opens. Use visible keyboard focus and responsive layout. A blocked physical interaction displays the corresponding engine explanation. Confirmations use explicit native buttons for boarding and waiting.

index.html provides `main#app`, styles.css, and module src/app.js. The app owns engine state, movement, scene transitions, and the render clock. Left/Right or A/D move the player, E interacts with the nearest reachable object or advances a dialogue page, and touch controls provide the same actions. src/locations.js binds objects to local choice IDs. src/renderer.js draws from the current presentation snapshot, while src/audio.js runs local audio after user activation. Important audio clues have captions. Restart clears progress and scene sounds. Respect reduced-motion preferences while retaining movement and feedback.

## Run and acceptance

`npm start` runs tools/serve.js at http://127.0.0.1:4173. `npm test` runs `node --test`. Server must serve ES modules over HTTP without dependencies. QA owns committed behavior tests and its report. Verify schema, inventory-aware reachability, escape gating through direct engine calls, immutability, idempotent grants, blocked/invalid actions, terminal scenes, and restart. Verify UI/browser behavior where tools allow; explicitly mark unexecuted checks NOT RUN.
