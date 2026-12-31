# Journal: STORY-0293

## 2026-12-31: built

The two maps came with STORY-0238, tile for tile and with every event. New here:

- **Dr. Elara asks again after NO.** Upstream's NO is for good and is the answer under the cursor. Now Elara says "I understand. It's not an easy story to hear. ..." at once
  after NO and forgets the answer. Upstream says that text only the next time. YES and B are as upstream. An old save with NO in it is asked again too.
- No word was changed.

Old saves in Nimrod are in STORY-0294.

### Can the player get stuck?

No case found.

- Losses to Rebel and Tru from each tile of their sight: the player wakes at the last centre, healed, with the same money, and can fight again.
  With one weak monster after a load in the office too. With no centre stored, the player wakes in the bedroom.
- Wherever a trainer has walked to for the fight, the player can go on (worked out from the map for each tile of sight).
- Tru can be beaten once. After it the guard Jake leaves and (7,19) is free. **When the player stands at (3,18), in Jake's way, Jake vanishes at once** instead of
  walking; with the player at (2,18) Jake walks upstream's way. The player can walk meanwhile, in any direction.
- A save right after Tru, in the hall and in the office loads where it was made.

### Texts for the user to decide

Texts are in `public/assets/l10n/en_US.po`. The rest of the table is in STORY-0294.

| Key                            | Speaker                                  | Can the player avoid it?           | Now                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | Proposal                                                                                                                                                                                                                      |
| ------------------------------ | ---------------------------------------- | ---------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `spyder_nimrod_tru1`           | Tru, before the fight                    | No                                 | "My weapons have won wars and subdued revolts in every corner of the world, and you think you have a chance against me?"                                                                                                                                                                                                                                                                                                                                                                                                                              | "My machines are famous in every corner of the world, and you think you have a chance against me?"                                                                                                                            |
| `spyder_nimrod_dirk1`          | Dirk, in the office                      | Yes, only when spoken to           | "Nimrod shares are a great buy - armies always need weapons!"                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         | "Nimrod shares are a great buy - everybody wants robos!"                                                                                                                                                                      |
| `spyder_nimrod_papers1`        | papers in the meeting room, by Dr. Elara | Yes, only with A at the papers     | "Mental Health Assessment / 'The soldier has shown a significant decline in mental health, frequently expressing guilt and remorse over past missions. / He reports hearing voices of those lost during operations, indicating unresolved trauma and survivor's guilt. / His fixation on the potential dangers of our technology suggests growing paranoia. / In summary, the soldier's mental health is precarious, and immediate action is necessary to support him.'"                                                                              | "Health Report / 'The soldier is sad and tired, and is sorry about some of the past missions. / The soldier warns everybody that our technology is dangerous. / In summary, the soldier needs a long rest and good friends.'" |
| `spyder_nimrod_papers2`        | papers in the meeting room, by Dr. Orion | Yes, only with A at the papers     | "Mental Health Assessment / 'The overseer is exhibiting signs of significant emotional distress, grappling with ethical dilemmas and the weight of recent operational decisions. / She reports a growing sense of isolation and anxiety, particularly concerning the evolving demands from investors that have necessitated a shift in project priorities. / Her fixation on the environmental impact of the river diversion project, including the draining of the lake, suggests a profound sense of responsibility and potential moral conflict.'" | "Health Report / 'The overseer is worried and feels alone. / The investors want new things all the time. / She keeps thinking about the river that we moved and the lake that is now dry. She feels that it is our fault.'"   |
| `spyder_flowerhouse2_soldier5` | the soldier Pip, Flower City             | Yes, only after the memory of Xeon | "You met Dr. Elara? Damn it... / Xeon isn't just a machine; it's a threat that could haunt us all. / I need to visit some old friends."                                                                                                                                                                                                                                                                                                                                                                                                               | "You met Dr. Elara? Oh no... / Xeon isn't just a machine; it's a danger to us all. / I need to visit some old friends."                                                                                                       |

Elara's memory of Xeon is long and hard to read for a first grader, but nothing in it is violent. NO skips it.

### Result for each fact

| Baseline                 | Same             | Differs                                              | Not checked                                                                                                                                             |
| ------------------------ | ---------------- | ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| map/spyder_nimrod_bottom | B1 to B9         |                                                      |                                                                                                                                                         |
| map/spyder_nimrod_room   | B1 to B7         |                                                      | B7: only that the six texts come and that the player is back in the Wayfarer Inn, seen and free. The note there was not read; the state was set by hand |
| battle/spyder_nimrod_tru | B1 to B6         | B4: with the player at (3,18), Jake vanishes at once | B5: a second win over Tru, which is in the Dragon's Cave. B4's walk was not compared with upstream's for a player at (3,18)                             |
| event/xeon-flashback     | B1 to B4, B6, B7 | B5: as decided, Elara asks again                     |                                                                                                                                                         |

Walkability: no differences on both maps.

## 2026-12-31: Review passed

All facts are in [QA.md](QA.md). Nothing was changed.
