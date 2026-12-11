# The Last Train — story map

**Spoilers: all branches and endings are described below.**

Sta. Brigida is a fictional Manila station inspired by PNR commuter rail. The station loudspeaker reads an unsent text to Ma, then a second voice warns against boarding. The player needs a way home. The night log and the SA DULO train each offer clues about the first voice.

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

Entering the office does not collect anything. Choose **Get the Staff key and head to the exit** (`secure_staff_key`) to take the key and move to the exit. This is the only grant in the story. On revisits, the action still takes you to the exit with the key. Repeat grants are deduplicated by the engine.

Office prose describes the labeled drawer without claiming that a key remains inside after collection. No prose consumes the key. The staff-exit escape alone requires it, and the blocked explanation points back to the office. Revisited arrival, platform, and carriage scenes describe a continuing situation rather than claiming a new arrival on every visit.

## Reproducible routes from a fresh game

1. **Escape — The Road Home:** `arrival` → **Check the lit office for a way out** (`inspect_office`) → **Get the Staff key and head to the exit** (`secure_staff_key`) → **Unlock the staff door and leave the station** (`unlock_exit`) → `ending_escape`.
2. **Unknown — Beyond the Timetable:** `arrival` → **Look for the train from the platform** (`visit_platform`) → **Look inside without boarding** (`inspect_carriage`) → **Board the train and follow Ma’s voice** (`board_train`) → `ending_unknown`.
3. **Rescue — The First Shift:** `arrival` → **Look for the train from the platform** (`visit_platform`) → **Stay in the lit shelter and wait until dawn** (`wait_until_dawn`) → `ending_rescue`.

## Recovery from the locked exit

From `arrival`, choose **Follow the signs to the staff exit** (`find_staff_exit`). The escape choice is visible but disabled with an explanation. Choose **Go to the station office** (`return_office`), then **Get the Staff key and head to the exit** (`secure_staff_key`). The escape choice is now available; choose `unlock_exit` to finish.

Alternatively, `return_platform` leads to the shelter and the rescue route, or to the carriage and the unknown route. No missing-key state traps the player.

## Clues before consequences

The office log records past encounters at 12:13, including someone hearing their mother’s voice and someone who stayed safely under the lamp. The platform notice gives the morning crew’s arrival time. The office sketch and exit window show the route to the street. The carriage gives the player a personal reason to board and a clear chance to step back.

The escape ending delivers the text and shows the clock moving past 12:13. The boarding ending makes the train’s promise literal by taking the player past their childhood self. The rescue ending reveals who recorded the warning and why.
