# The Last Train — story map

**Spoilers: all branches and endings are described below.**

Sta. Brigida is a fictional Manila station inspired by PNR commuter rail. The unsent text home and the unlisted train’s SA DULO display recur across the branches. The office log gives optional context to the train’s imitation of a familiar voice.

Exactly eight scenes form five decision scenes and three endings. Inventory contains only `staff_key` (Staff key). There are no timers or visit flags. The train remains available until an ending is chosen; waiting until dawn is an explicit choice that advances the story to its conclusion.

| Scene | Choice ID | Destination | Effect or requirement |
| --- | --- | --- | --- |
| `arrival` | `inspect_office` | `office` | None |
| `arrival` | `visit_platform` | `platform` | None |
| `arrival` | `find_staff_exit` | `staff_exit` | None |
| `office` | `secure_staff_key` | `staff_exit` | Intentionally collect/check the Staff key |
| `office` | `return_concourse` | `arrival` | None |
| `office` | `visit_platform` | `platform` | None |
| `platform` | `inspect_carriage` | `carriage` | Inspect from the platform; no boarding yet |
| `platform` | `find_staff_exit` | `staff_exit` | None |
| `platform` | `wait_until_dawn` | `ending_rescue` | Choose to wait until dawn |
| `staff_exit` | `unlock_exit` | `ending_escape` | Requires Staff key |
| `staff_exit` | `return_office` | `office` | Available with or without key |
| `staff_exit` | `return_platform` | `platform` | Available with or without key |
| `carriage` | `board_train` | `ending_unknown` | Explicitly choose to board |
| `carriage` | `step_back` | `platform` | Remain at the station |

The three ending scenes have no story choices. The interface provides Restart throughout play, including at endings. Restart or refreshing the page clears the inventory and returns to `arrival`.

## Key acquisition and revisits

Entering the office does not collect anything. Choose **Make sure you have the staff key; head to the staff exit** (`secure_staff_key`) to take the key and move to the exit. This is the only grant in the story. The same action remains coherent on revisits: check that you still have the key, then continue. Repeat grants are deduplicated by the engine.

Office prose describes the labeled drawer without claiming that a key remains inside after collection. No prose consumes the key. The staff-exit escape alone requires it, and the blocked explanation points back to the office. Revisited arrival, platform, and carriage scenes describe a continuing situation rather than claiming a new arrival on every visit.

## Reproducible routes from a fresh game

1. **Escape — The Road Home:** `arrival` → **Explore the station office** (`inspect_office`) → **Make sure you have the staff key; head to the staff exit** (`secure_staff_key`) → **Unlock the staff door and leave the station** (`unlock_exit`) → `ending_escape`.
2. **Unknown — Beyond the Timetable:** `arrival` → **Look along the platform** (`visit_platform`) → **Examine the open carriage doorway** (`inspect_carriage`) → **Board the strange train and accept the unknown destination** (`board_train`) → `ending_unknown`.
3. **Rescue — The First Shift:** `arrival` → **Look along the platform** (`visit_platform`) → **Stay in the lit shelter and wait until dawn** (`wait_until_dawn`) → `ending_rescue`.

## Recovery from the locked exit

From `arrival`, choose **Follow the staff-exit signs** (`find_staff_exit`). The escape choice is visible but disabled with an explanation. Choose **Go to the station office** (`return_office`), then **Make sure you have the staff key; head to the staff exit** (`secure_staff_key`). The escape choice is now available; choose `unlock_exit` to finish.

Alternatively, `return_platform` leads to the shelter and the rescue route, or to the carriage and the unknown route. No missing-key state traps the player.

## Clues before consequences

The arrival loudspeaker warns against boarding. The office log and platform notice establish when the morning workers arrive. The office sketch and exit window show the staff door opening onto the lane by the crossing. Inspecting the carriage lets the player hear a familiar voice on the unlisted train while the shelter lamp shows the way back.

The escape ending delivers the unsent text and takes the player back into the city. The boarding ending takes the train’s promise of home to a house the player can only remember. The rescue ending lets the player call Ma from the station and adds another entry to the night log.
