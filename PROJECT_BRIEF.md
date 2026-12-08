# The Last Train — Project Brief

PROJECT: THE LAST TRAIN

Build a short, complete, single-player choose-your-own-adventure browser game. The player wakes at an empty railway station at 12:13 AM. The main entrance is locked. A strange train approaches, and an announcement warns against boarding it. The player explores, discovers a staff key, and chooses how to leave or wait for help.

EXPERIENCE AND SCOPE
- Genre: atmospheric mystery with mild suspense and no graphic content.
- Target: a few minutes per playthrough and a first version achievable in one focused day.
- Exactly 8 scenes total: 5 decision scenes and 3 ending scenes.
- Exactly these scene IDs: arrival, office, platform, staff_exit, carriage, ending_escape, ending_unknown, ending_rescue.
- Start at arrival. Most decision scenes have 2 or 3 choices.
- The only collectible is staff_key, displayed as Staff key.
- The player must possess staff_key to reach ending_escape through the staff exit.
- ending_unknown follows a clearly labeled decision to board the strange train. The carriage scene can represent examining the doorway before committing to boarding.
- ending_rescue follows a decision to wait until dawn.
- All three endings must be reachable from a fresh game.
- Every reachable non-ending state must offer an available action and a route to an ending. A locked exit must leave a useful route back to exploration.
- The story should provide clues before consequential choices. Revisited scenes must remain coherent. Paths may reconnect.
- Ending scenes have no story choices. Restart is a separate interface control available throughout the game.
- State lasts for the current page session. Refresh starts a new game. Save/resume is outside this first version.
- Required presentation: readable story text, choice buttons, a small inventory indicator, and responsive layout.
- Animation, SFX, VFX, artwork, and audio are optional polish after the core acceptance checks pass. The game must remain complete without them.

TECHNOLOGY
- Vanilla HTML, CSS, and JavaScript ES modules.
- Authored story data; no live AI service, API keys, accounts, backend, or database is required.
- No runtime dependencies or build step for this version.
- Use a local HTTP server for development. Do not assume opening index.html through file:// will run the modules correctly.
- Lead-owned package.json sets "type": "module" and provides "test": "node --test". The test harness uses built-in Node facilities when Node is available.
- Prefer existing environment tools. Report an unavailable browser, Node runtime, or server honestly.

FILE OWNERSHIP
Lead: PROJECT_BRIEF.md, CONTRACT.md, index.html, src/app.js, package.json, README.md.
Story: src/story.js, docs/story-map.md.
Interface: src/ui.js, styles.css.
Logic: src/engine.js.
Reviewer: tests/game.test.js, docs/qa-report.md.

STORY MODULE
src/story.js exports a named constant: story.

The following describes data shapes; implement them as ordinary JavaScript objects:

Story:
  title: string
  startSceneId: string
  items: object mapping item IDs to display labels
  scenes: object mapping scene IDs to Scene objects

Scene:
  title: string
  paragraphs: array of strings
  ending: null | "escape" | "unknown" | "rescue"
  choices: array of Choice objects

Choice:
  id: string, unique within its scene
  label: string
  target: existing scene ID
  requires: array of item IDs, all of which must be possessed
  grants: array of item IDs to add after an allowed choice
  blockedReason: string explaining a missing requirement

Every field is present. Use [] for empty arrays and "" when no blocked reason is needed. Use items = { staff_key: "Staff key" }. Scene prose and choice labels are plain text. Each ending scene has its corresponding ending value and choices: []. Other scenes use ending: null.

ENGINE MODULE
src/engine.js exports these named functions:

createInitialState(story)
  Returns a fresh { sceneId: story.startSceneId, inventory: [] }.

applyChoice(story, state, choiceId)
  Resolves the choice in the current scene.
  Verifies all requirements before applying effects or changing scenes.
  For a valid available choice, returns a new state with the target scene and granted items added without duplicates.
  For an unknown or unavailable choice, returns the current state unchanged.
  Does not mutate the story or previous state.

getViewModel(story, state)
  Returns exactly these fields:
  gameTitle: string
  sceneId: string
  sceneTitle: string
  paragraphs: array of strings
  inventoryLabels: array of strings
  ending: null | "escape" | "unknown" | "rescue"
  choices: array of { id, label, enabled, blockedReason }

A choice is enabled only when all required items are present. Blocked choices remain visible with an explanation. For enabled choices, blockedReason is "". The engine is independent of the DOM, storage, audio, networking, and timers.

INTERFACE MODULE
src/ui.js exports:

renderGame(rootElement, viewModel, { onChoose, onRestart })

onChoose receives a choice ID. onRestart takes no arguments.
The interface renders the supplied view model and invokes callbacks. It never changes game state, imports story data, or invents story rules.
Use native buttons and plain-text rendering. Disabled choices show their explanations. Include a useful empty-inventory label. Support keyboard navigation and visible focus. After navigation or restart, focus the scene heading so keyboard users can continue. Avoid accumulating event listeners across renders.

APPLICATION WIRING
index.html contains a main element with id="app", loads styles.css, and loads src/app.js as a module.
src/app.js imports story, the engine functions, and renderGame. It owns the current state and connects callbacks to transitions and rendering. Restart creates a fresh initial state. Guard callbacks from an obsolete render so repeated clicks do not skip scenes.

WORKING RULES
- Read the brief and contract before editing. Work only in assigned files.
- Raise interface changes with the lead before changing exports, IDs, or field names. The lead updates the contract and informs every affected agent.
- Use small in-memory fixtures if another agent's files are not ready. Keep temporary fixtures out of the delivered app.
- Preserve existing user work and follow applicable workspace instructions.
- Make routine implementation decisions independently; report assumptions and concrete blockers.
- Report only checks actually performed. Mark anything unavailable as not run.
- Deliver complete files and integration notes, not just a plan or snippets.
- Use the standard handoff format: files changed; implemented behavior; checks and results; known issues; integration notes.
