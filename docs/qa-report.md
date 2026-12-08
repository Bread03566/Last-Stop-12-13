# The Last Train — independent QA report

Result: **PASS** for the specified first-version acceptance criteria in the tested Node/Chromium environment. No production defects or release blockers found. Optional audio, animation, and artwork are omitted.

Reviewed on 2026-12-08 by the independent QA Reviewer agent after all builder handoffs and application integration. QA changed only `tests/game.test.js` and this report.

## Automated contract and gameplay checks

Environment: Windows, Node.js v24.18.1. Command executed from the project directory:

```powershell
npm.cmd test
```

Observed: **13 tests passed; 0 failed; 0 skipped** using the built-in Node test runner.

The committed tests cover:

- Exact eight scene IDs, complete story/scene/choice schema, unique local choice IDs, valid targets, and the sole known item.
- Exactly three terminal scenes with the correct ending values and no choices.
- Independent fresh initial states and inventory arrays; restart represented by creating a new initial state.
- Inventory-aware enumeration of **15 reachable states**, with authored requirements evaluated independently of the engine. All three endings are reachable; every reachable non-ending state has an action and a route to an ending. Intentional loops terminate during enumeration.
- All reachable engine transitions compared against independently calculated requirements, grants, and destinations.
- Direct engine calls cannot unlock the staff exit without the key or use a choice belonging to another scene.
- Entering the office alone grants nothing; `office.secure_staff_key` is the only granting action.
- Repeated grants remain a single key, and movement/revisits preserve inventory.
- All three documented ending routes and the locked-exit recovery route.
- Unknown, blocked, and ending-scene actions leave the identical state unchanged.
- Deeply frozen story/state inputs survive transitions and view-model generation without mutation.
- Exact view-model fields, inventory labels, all visible choices, enabled flags, and blocked explanations.
- A focused fixture verifies all required items are necessary and a choice cannot grant its own missing requirement before checking it.

## Executed browser checks

Used existing local Playwright Core and headless Chromium **151.0.7922.34**. No dependencies were installed or added to the game. The local HTTP server was available at http://127.0.0.1:4173.

QA independently executed the Lead's browser check:

```powershell
node tools/check-browser.js C:/Users/Delia/Documents/GitHub/aces-frontend/node_modules/playwright-core
```

The package path is specific to this environment; the script accepts another existing Playwright Core installation as its argument. Browser checks remain separate from the dependency-free `npm test` command.

Observed successful checks:

- Opening scene rendered through HTTP and ES modules; heading received focus.
- Escape, unknown, and rescue routes completed at **360px and 1280px** widths; restart after each ending restored arrival and empty inventory.
- Locked escape button was disabled with its explanation. Returning to the office, collecting the key, and escaping worked.
- Collected key appeared in inventory. Restart and page refresh cleared it and restored opening content.
- Tab reached a story choice; Enter and Space activated it. Scene changes and restart focused the scene heading.
- Repeated clicks on an obsolete rendered button did not skip a scene; repeated restarts left no stale inventory.
- No uncaught page errors were observed.

QA also executed an independent Node/Playwright script supplied through PowerShell stdin (`$qaBrowser | node --input-type=module`), without saving fixtures into production files. It checked:

- **All five decision scenes at both 360px and 1280px**: no horizontal document overflow, focused scene heading, body-story font at least 16px, and all primary buttons at least 44px in both dimensions.
- An obsolete restart button retained from the opening render could not reset a later scene after the key had been collected. This exercises the obsolete-callback guard while a reset would otherwise visibly change state.
- From an ending, Tab reached Restart and Space restarted with heading focus.
- Ten renderer calls followed by one click produced exactly one callback.
- Literal markup supplied in a temporary view model remained text and did not create an image element.
- No uncaught page errors during these additional checks.

QA visually inspected full-page opening screenshots at 360px and 1280px. Text, choices, inventory, and restart were readable and contained within their layouts. Mobile content scrolls vertically as expected. Screenshots were temporary verification artifacts, not required game assets.

## Source and narrative inspection

Read the shared specification, fixed contract, QA prompt, integrated production modules, HTML/CSS, server, README, browser-check script, and spoiler map.

- Application owns state, uses the fixed imports, resets through `createInitialState`, and rejects callbacks from previous render generations.
- UI uses native buttons, plain text, disabled explanations associated with their controls, visible focus styling, and replacement DOM rather than accumulated listeners. It does not implement story rules.
- Engine is deterministic and independent of browser services and timers. It checks requirements before grants or navigation.
- The initial warning precedes boarding. Carriage inspection stays on the platform and offers a return route; boarding is explicitly labeled. Timetable and office notes establish the dawn rescue before choosing to wait. The staff-door route and key location are explained before escape.
- Revisits do not claim the key remains in its drawer after collection. Repeating the key action is framed as ensuring possession. The notice about where the key is kept remains a notice, rather than a dynamic inventory assertion.
- README's run/test commands, controls, refresh behavior, file layout, and extension instructions match the application. The spoiler guide's exact route IDs are exercised by committed tests.

## Defects and limits

No defects requiring builder fixes were found; no defect routing or fix retest was necessary. The required gameplay, keyboard, responsive-layout, and error checks were executed in Chromium.

**NOT RUN:** physical touchscreen-device testing, screen-reader testing, and Firefox/Safari/other-browser compatibility checks. These are additional coverage limits, not claims of verified support. To extend coverage, start the documented server, follow each spoiler route in the chosen browser/device, test the locked exit and recovery, restart after collecting the key and each ending, check Tab/Enter/Space and heading focus where supported, inspect narrow/desktop layouts, and watch for console errors.

Final assessment: **PASS**, with the tested environment and additional coverage limits stated above.
