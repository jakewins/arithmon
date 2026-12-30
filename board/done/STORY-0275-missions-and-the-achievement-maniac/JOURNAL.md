# Journal: STORY-0275

## 2026-12-30: built, and not handed out yet

- `src/game/mission.ts` has the mission and works out its progress from the story variables. The session and the save hold only which missions were
  given. A save without them has none.
- `set_mission` gives each mission whose condition is met and that the player does not have.
- `MissionScene` and `ui/missionPages.ts` are the two windows. MISSIONS stands in the pause menu while a mission is open.
- `No Missions` runs `set_mission` too, so a mission that was deleted by mistake comes back.

**The child sees none of this yet.** The mission can't be finished: it needs both fossils and Shammer (0306), trading (0261), and Candy Town with its boat (0303).
So the maniac's question and the event that gives the mission stay left out, and he says nothing, as before. STORY-0303 has an acceptance criterion
for putting them back.

### Result for each fact

"Opened" means tried with the two events put back for the test.

| Baseline                 | Same                              | Differs                                                                    | Not checked       |
| ------------------------ | --------------------------------- | -------------------------------------------------------------------------- | ----------------- |
| map/citypark_house1      | B2 to B4                          |                                                                            | B1, B5, B6        |
| ui/missions              | B1, B3, B4, B6 to B8, B10, opened | B5: left and right do nothing; B9: always up to date; B11: a list of names | B2 with two       |
| event/achievement-maniac | B1 to B5, opened                  | today he says nothing; B6: the mission arrives                             | that B2 is silent |

B6 of the missions differs in one point: after YES the maniac can give the mission again.

### Evidence

- `mission.test.ts`: four orders of the steps, given once, not before the YES, again after it was deleted. `save.test.ts`: saves with and without missions.
- Opened, with real keys: NO, cancel and YES; one book; the talk after it; save and load; list, mission, NO, cancel and YES at "Delete mission";
  the cursor is on MISSIONS again after the list; talk brings the mission back without a second book; all steps done, and MISSIONS is gone.
- Old saves inside the house: never talked, said no, said yes. As shipped nothing happens to them. Opened, the first two get the question, and the
  third gets the book and the mission once.
- The menu with all eleven lines, the mission and the question, in windows of 256x144 and 520x300: all fits.
- `qa/walkability.ts --live 24`: no differences. The door both ways.

## 2026-12-30: review, pass

- `QA.md` has what was checked.
- `engine-audit.yaml`: a tool had changed the layout of entries of other stories. Only the lines of this story are changed now.
- `left-out-events.yaml`: the reason for the two laboratory scenes said that `set_mission` is missing. It works now, and STORY-0306 puts them back.
- STORY-0303 now says which events to put back, where, and how.
- `MissionList` can hold more lines than the one mission needs. It is a few lines, and it is how upstream's list works, so it stays.
