# The Last Train — story map

**Spoilers: all branches and endings are described below.**

Sta. Brigida is a fictional Manila station inspired by PNR commuter rail. The station loudspeaker reads an unsent text to Ma, then a second voice warns against boarding. The player needs a way home. The night log and the SA DULO train each offer clues about the first voice.

Exactly eight scenes form five playable spaces and three endings. Inventory contains only `staff_key` (Staff key). The train remains available once it arrives. Waiting until dawn requires confirmation at the platform shelter.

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

Walk to the desk in the office and interact with **Open STAFF KEY drawer** (`secure_staff_key`). Close its description to take the key through the service passage to the corridor. This is the only grant in the story. The drawer is empty on revisits and still leads into the corridor. Repeat grants are deduplicated by the engine.

Office prose describes the labeled drawer without claiming that a key remains inside after collection. No prose consumes the key. The staff-exit escape alone requires it, and the blocked explanation points back to the office. Revisited arrival, platform, and carriage scenes describe a continuing situation rather than claiming a new arrival on every visit.

## Reproducible routes from a fresh game

Stand up and check the phone by the bench. Start walking to hear the draft repeated over the PA, then advance to the boarding warning.

1. **Escape — The Road Home.** Interact with the lit office door, inspect the log, and open the STAFF KEY drawer. In the staff corridor, walk right to the crossing and unlock the door.
2. **Unknown — Beyond the Timetable.** Take the platform doorway from the concourse. Approach the open carriage and look inside. After Ma’s voice, interact at the threshold and confirm boarding. To return to the platform instead, cancel the confirmation and walk left to the **Step back** prompt.
3. **Rescue — The First Shift.** On the platform, walk past the carriage to the amber shelter lamp. Interact with the bench notice and confirm that you want to wait until dawn.

## Recovery from the locked exit

From the concourse, follow the signs to the staff corridor. Try the locked door at the far right to get the drawer hint. Walk back left to the office entrance, collect the key, and return to the same door.

Alternatively, `return_platform` leads to the shelter and the rescue route, or to the carriage and the unknown route. No missing-key state traps the player.

## Clues before consequences

The office log records past encounters at 12:13, including someone hearing their mother’s voice and someone who stayed safely under the lamp. The platform notice gives the morning crew’s arrival time. The office sketch and exit window show the route to the street. The carriage gives the player a personal reason to board and a clear chance to step back.

The escape ending delivers the text and shows the clock moving past 12:13. The boarding ending makes the train’s promise literal by taking the player past their childhood self. The rescue ending reveals who recorded the warning and why.
