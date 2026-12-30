# QA: Small maps in the middle of the screen

**Verdict: PASS**

- Baseline: baseline/mechanic/small-map-camera
- Our commit: STORY-0407, rebased on `main` 0429a2f. After a second rebase, on the battle story and later ones, the
  doors, loads, battles and `camera_position` ran again
- QA by: the reviewer agent, who did not write the change

`capture.py` ran again: its 2613 camera places on 16 maps follow the rule below, and 192 more are the walled garden of B11.
The rule: in the middle if the map is smaller than the screen, else the player's tile in the middle, up to the map's edge.

| Fact                                 | Result    | Evidence                                                                                                                                                              |
| ------------------------------------ | --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| B1 to B3, B5 corners                 | pass      | all 78 of our maps, up to 9 places each, 693 in all: each on the rule. Large maps are where `main` has them, and their pictures are the same but for 14 pixels in one |
| B4 exactly as wide                   | pass      | none of our maps is 16 wide, so upstream's own `greenwash_level3` was put in its place for the test: x is 0, y 0 to 80, as upstream                                   |
| B6 walking                           | pass      | every drawn frame on the way through the doors below is on the rule                                                                                                   |
| B7 black around the map              | pass      | the area outside is 0,0,0 in every frame, also in the fades                                                                                                           |
| B8 `camera_position`                 | pass      | bedroom, café, daycare: corners, tiles outside on three sides, and back to the player                                                                                 |
| B9 bubble, tint, picture, text, menu | pass      | against upstream: 0 pixels differ for bubble, tint and picture. Text and menu differ in the letters only                                                              |
| B10 fade                             | pass      | the camera stays in place in all frames of the fades between maps                                                                                                     |
| B11 maps without `edges: clamped`    | not built | accepted by the coordinator: the two walled gardens come with their own stories                                                                                       |

Pictures against upstream, 16 maps: 10 have no different pixel. In the others a character stands or looks elsewhere, or the clock of
Paper Town differs (qa/upstream-left-ours-right.png).

## Other checks

- **Screens in the bedroom, the scoop and the café**, next to `main`: party, journal, bag and full-screen picture are the same
  pixel for pixel. Text at the top and bottom, choice, five monsters, pause menu, save and load list are at the same place on the screen, over the
  moved map (qa/screens-bedroom-ours-then-main.png). Name entry and shop by eye.
- **Scenes:** both flashbacks, the advert in the bedroom up to the scoop, a battle won and back, a whiteout into the bedroom.
- **Doors with real keys**, a log of each drawn frame: Paper Town, scoop, home, bedroom, the rival's house with its bedroom and
  office, Cotton Town, café, house 1. No frame in the wrong place. The first four and the café also with the processor slowed 4 times, and
  the first four with files that take 3 s more. The same for loading a save in the bedroom, the café and the scoop.
- **Stand-in maps:** qa/small-maps-1.png to 3. All in the middle.
- **Windows:** 390x844, 844x390, 1024x600, 1920x1080, and turned.
- **Checked-in scripts:** indoor-camera-follow, title-screen, viewport-and-scaling, campaign-intro-playthrough, paper-daycare,
  paper-rival, paper-manor, paper-scoop-intro, bedroom-intro pass.

## Found, not from this story

- `qa/draw-order.ts` stops at its last part, also on `main`: since STORY-0405, "Load" opens the list of saves. With one key press more
  it finds no faults.
- `qa/spyder-downstairs-test.ts` fails, also on `main`: it waits for Mom's text. With real keys she talks from the left and from above.

## Not checked

- Real phones, and browsers other than Chromium.
- A battle lost by playing it, into a small room: the script set the health of the party to zero on Route 1, and the game did the rest.
