---
feature: The list of missions and the screen of one mission
kind: ui
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - tuxemon/states/mission.py
  - tuxemon/mission/mission.py
  - tuxemon/event/actions/set_mission.py
  - mods/tuxemon/db/mission/spyder.yaml
setup:
  map: spyder_citypark_house1 (6,6)
  variables: maniac_achievements yes, maniac_help yes
  mission: spyder_maniac_achievement1, put in by hand (see Summary)
---

# The list of missions and the screen of one mission

## Summary

**A player never sees these screens**: nothing gives the player a mission (`baseline/ui/pause-menu`, B14;
`baseline/event/achievement-maniac`, B6). Here the campaign's only mission was put in the player's list by code. After that all
was done with keys, but the story variables were set by hand.

Output `list` is what `capture.py list` prints, and so on.

## Behavior

### The list

- **B1** MISSIONS stands in the pause menu between PLAYER and SAVE while there is an open mission whose condition is
  met: `maniac_achievements:yes` (outputs `list`, `two`).
- **B2** A window of 80% of the screen over the pause menu, with one line for each mission: "1. Book Wishes 1 (33.3%)" (list.png). With two, the order is by slug, and one that can be repeated has an @ after its name: "2. Second@ (33.3%)" (two-list.png; the
  second one is made up). Up and down were not tried in the list.
- **B3** a opens the mission. b goes back to the pause menu.

### One mission

- **B4** From top to bottom (one.png): "Book Wishes 1", "Giving a dog tuxemon to a Cat Girl", "Next mission: -", "Progress" with a green bar and
  "33.3 %", and the button "Delete mission". One that can be repeated also has "This mission is repeatable." (two-one.png).
- **B5** Left and right go to the mission before and after, and round at the ends. With one mission they do nothing. b goes back to
  the list (outputs `list`, `two`).
- **B6** "Delete mission" asks "Do you want to delete this mission?" with NO / YES, NO chosen (delete-no.png). NO goes back to the mission.
  YES deletes it and closes everything, the pause menu too. MISSIONS is gone, and `set_mission` does not bring it back (output `delete`).

### Progress

- **B7** The steps and what completes them (mission/spyder.yaml):

  | Step             | Level | Needs                                                    |
  | ---------------- | ----- | -------------------------------------------------------- |
  | start_validation | 0     | `maniac_achievements:yes`                                |
  | fossil_check     | 1     | `got_both_fossils:yes`                                   |
  | shammer_check    | 1     | `got_shammer:yes`                                        |
  | candy_trade      | 2     | `catgirl_candy_hastraded:yes`, and both of the two above |

- **B8** The percentage counts levels, not steps: 33.3 at the start, 66.7 with one of fossils and shammer, still 66.7 with only
  the trade added, 100 when all is done. The trade alone leaves it at 33.3. All orders end at 100 (outputs `steps`, steps-\*.png).
- **B9** The steps are looked at when `set_mission` runs and when the list is opened. Just after the mission is given it is at 0 (output `list`, "given").
- **B10** At 100% the mission is `completed` and MISSIONS is gone from the menu. No message comes, and no screen lists what is
  done (outputs `steps`).
- **B11** What a save holds: slug, an id, the completed steps, the status and the owner (output `save`; loading was not tried).

## Looks like a fault upstream

- The screens cannot be reached (Summary).
- The data asks for the trade and **any** of fossils and shammer (`any_of`), but upstream wants both (B8): with one of the two the trade
  does not count.
- The steps have descriptions in the data, but no screen shows them. The player is told only about the Cat Girl, not about the fossils.
- "Next mission" shows slugs, not names, if there are any (read).
- A deleted mission is gone for good, and the maniac does not notice.

## Notes

- The pause menu with all entries: `baseline/ui/pause-menu`, B15.

## Assets

- `mods/tuxemon/gfx/ui/background/gradient_blue.png`

## Reproduce

```bash
for part in list "steps one" "steps two" "steps all" delete two save; do
  baseline/tools/run baseline/ui/missions/capture.py $part
done
```
