# STORY-0309: journal

## 2026-12-31: built

The four maps came with STORY-0238, and the cure before Billie's battle with STORY-0281. Three things are new:

- **`Cure For Late Comers`**, an event of ours for the whole campaign, in `src/game/event/campaignEvents.ts`, as our `spyder.yaml` stays upstream's file: after `hospitalcure:yes` an ill monster in the party is made immune as soon as the player stands on a map.
- **`The Cure And The Others`** (`left-out-events.yaml`): the cure with one more line, `spyder_hospital_cure2`, "Your other tuxemon are on the PC. You can fetch them now.",
  if the ward holds a monster. `The cure!` is the same without it.
- **Old saves**: the hospital is in `BEHIND_NIMROD`, see STORY-0303.

### Played

- **The whole way on foot**, from Henrik through the front door, lift, Garvan, lift, Trafford, the four fights, stairs, screen and cure, saved and loaded in between. With one ill
  monster it came back as it was, with an owner, raised Melee and training points. With two, both scientists gave theirs.
- **The way to the aardant**: greenhouse, Greenwash's two floors, the hole, Looten, and out again.
- **The cure** from four of the six tiles around the table, with and without monsters in the ward: won, lost, and once with a real battle (1600). After a loss the player wakes at
  (6,7) downstairs, immune, and the ward is on the PC. Billie doesn't come again.
- **The ward keeps HP**: 5 stays 5, a fainted one stays fainted, also through a save.
- **Later**: an ill monster picked from the shelter with real keys is immune when the PC closes. An ill one in the party of a loaded save is, too.
- **A full party**: Garvan says the texts and gives nothing, once. The monster stays in the ward.

In most fights of these runs the battle was cut short with a win.

### Result for each baseline fact

| Baseline               | Pass                 | Not checked, or not the same                                                                                                      |
| ---------------------- | -------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| spyder_candy_center    | B2 to B4, B7         | B1 look and tune; B5: the bill; B6: the sign                                                                                      |
| spyder_candy_hospital1 | B2, B3, B4, B6 to B8 | B1; B4: money not seen, as the battles were cut short; B5: only the way past Felu                                                 |
| spyder_candy_hospital2 | B2 to B8             | B1; B5: money, as above                                                                                                           |
| spyder_candy_hospital3 | B2 to B5             | B1; B5: two of the six tiles at the table                                                                                         |
| hospital-screen        | B1 to B3             | B5 can't happen; B6 from source                                                                                                   |
| the-cure               | B1 to B7, B15        | B8, B11 to B14 changed as decided; B9, B10: a full party and a full shelter at the ward were not played; B16: STORY-0308 and 0311 |
| spyder_billie-hospital | B2, B4, B6           | B1: getting in Billie's way; B3: the team, not HP and techniques; B5; B7 from source                                              |

Walkability: `qa/walkability.ts`, no differences, also with `quarantine_garvan`, `quarantine_qua2` and `hospitalcure`. `qa/draw-order.ts`: no faults.
`qa/interactables.ts` calls these faults, and they are none: the lifts, which open a choice without a text (each answer played by hand), and the characters that share a tile, where
one A brings everybody's texts, as upstream.
