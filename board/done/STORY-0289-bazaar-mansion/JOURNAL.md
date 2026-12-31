# Journal: STORY-0289

## 2026-12-31: built

The three maps came with STORY-0238, tile for tile and with every event. New here:

- **Mickey stands aside after the fight**, on (3,9), at once and on every later visit. TM: Ubuntu can be fetched whenever the player likes.
  Tried with fights that start on (4,10) and on (6,10).
- **Old saves**: the first mansion stood on Route 3. A save in any of its three maps now goes on at its old door there, (22,11). Such a player has not
  beaten Koan, whom nobody passes on the way to today's mansion (`leaveOldMansion` in `rescue.ts`). Who beat Koan stays where the save is.
- No word was changed. The flashback in the Scoop of Flower City is still left out.

### Can the player get stuck?

No case found.

- A loss wakes the player at the last centre, healed and with the same money. Tried on every tile of sight of all eleven trainers, and the next try works.
  The nurse in the hall and Josephine do not change that place, as upstream. The trainers who were beaten stay beaten.
- After a loss to Catholi the captain stays found. The player goes through the hole again and need not speak to the captain again.
- A save in the cellar loads there. A loss to Catholi right after such a load was played too: with a centre stored it leads there, and with none to
  the player's bedroom, healed and free to walk.
- Without having spoken to the captain, the friends stay. The player can go up for the Dojo Pass, and must go back down to the captain to leave.

### The captain's return, disturbed

`captainreturns` is set before anybody walks, so nothing can be lost. Tried: standing on the captain's goal, walking up, walking down, down the stairs in the
middle of it, the pause menu, mashed keys, and a save with a load in the middle. Each time all three were gone afterwards and the player was free.

### The five who can't be avoided

Simulated, 150 battles each: one of the five first monsters at the level, with a Cardiling and an Aardorn two levels lower. No items, no evolution. "Strong"
always takes the strongest technique that can be paid, "any" takes one at random. The party is at full health at the start of each fight.

| Trainer  | Level 18: strong / any | Level 21  | Level 24  |
| -------- | ---------------------- | --------- | --------- |
| Lucy     | 99% / 99%              | 100 / 100 | 100 / 100 |
| Catholi  | 55% / 37%              | 85 / 78   | 96 / 93   |
| Jackson  | 11% / 24%              | 73 / 60   | 92 / 80   |
| Ricardo  | 18% / 6%               | 53 / 29   | 78 / 61   |
| Gillette | 8% / 7%                | 45 / 25   | 52 / 55   |

From the front door past Lucy, two wild monsters and Catholi without any healing: 5% / 3% at level 18, 31% / 20% at 21, 56% / 54% at 24. With six wild monsters: 0% / 0%,
1% / 7%, 13% / 17%. Then Jackson, Ricardo and Gillette in one go after Josephine: 5% at best. So the child will lose here more than once, or needs potions and higher levels.
That is upstream's. A second try is easier, as those who were beaten do not fight again and the experience stays.

### The Dojo Pass

Lenny gives it once: also after a save and a load, and with mashed or held keys. Lenny does not go away, so it can't be missed. With it the monk in Flower City lets
the player into the dojo. All four floors are open there as upstream's maps, but their own stories (0291, 0292) are not done: on the first floor the paid
services are left out, on the second and third there are trainers, on the third also technique machines, and Thri is on the fourth. This was read from the events, not played.

### Lines about drinking, for the user to decide

Texts are in `public/assets/l10n/en_US.po`. The proposals keep the hint that the captain went to the mansion.

Shown today, in the mansion:

| Key                              | Speaker                   | Now                                                                                        | Proposal                                                              |
| -------------------------------- | ------------------------- | ------------------------------------------------------------------------------------------ | --------------------------------------------------------------------- |
| `spyder_mansion_captain1`        | the captain, cellar       | "I wandered off during last night's drinking session and fell down here."                  | "I wandered off while we were singing last night and fell down here." |
| `spyder_mansion_drinkingbuddya1` | the friend at (3,8), hall | "I wonder where our drinking buddy has gotten to?"                                         | "I wonder where our friend the Captain has gotten to?"                |
| `spyder_mansion_drinkingbuddyb1` | the friend at (3,9), hall | "We started singing an old sea shanty, and by the time we'd done the Captain was missing!" | Keep: nothing in it is about drinking.                                |
| `spyder_mansion_drinkingbuddya2` | the friend at (3,8)       | "There you are old friend! Let's get you back to the river."                               | Keep.                                                                 |
| `spyder_mansion_drinkingbuddya`  | a name, not on the screen | "Drinking Buddy A"                                                                         | "Captain's Friend A"                                                  |
| `spyder_mansion_drinkingbuddyb`  | a name, not on the screen | "Drinking Buddy B"                                                                         | "Captain's Friend B"                                                  |

Lucy's "Have you ever tried drinking Imperial Tea?" is about tea. Keep.

Left out today, the flashback in the Scoop of Flower City (`spyder_flower_scoop`, events `Trigger Flashback` and `Flashback`). The speaker's name is part of the text.
In all of them "Drinking Buddy 1" and "2" become "Friend 1" and "Friend 2". The shop assistant's question and the captain's lines tell of the mansion:

| Key                           | Speaker            | Now                                                                                                                      | Proposal                                                                                                            |
| ----------------------------- | ------------------ | ------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------- |
| `spyder_drinking_trigger`     | the shop assistant | "Yesterday night, something incredible happened. / I'm still trying to process it all. Would you like to hear about it?" | Keep.                                                                                                               |
| `spyder_drinking_flashback1`  | Captain            | "I'm off, guys! I'm going on an adventure! I'm going to find the... the... treasure of the mansion!"                     | "I'm off, guys! I'm going on an adventure! I'm going to find the treasure of the mansion!"                          |
| `spyder_drinking_flashback2`  | Drinking Buddy 1   | "Dude, you're not even making sense! Sit back down and finish your drink! / We're in the middle of a sale at Scoop, ..." | "Dude, you're not even making sense! Sit back down and sing with us! / We're in the middle of a sale at Scoop, ..." |
| `spyder_drinking_flashback3`  | Drinking Buddy 2   | "Yeah, you're not even going to make it out of the shop, let alone find any treasure!"                                   | "Yeah, you always get lost, even in this shop! How will you find any treasure?"                                     |
| `spyder_drinking_flashback4`  | Captain            | "No, no, no! I'm a... a... a treasure hunter! ... made his fortune in... in... something. / Don't remember what, ..."    | The same without the stammering: "I'm a treasure hunter!", "made his fortune in something or other."                |
| `spyder_drinking_flashback5`  | Drinking Buddy 1   | "Dude, you're not even making sense! You're just making this up as you go along!"                                        | Only the name.                                                                                                      |
| `spyder_drinking_flashback6`  | Drinking Buddy 2   | "Yeah, and what's with the mansion? You've been talking about that place for years, but you've never even been inside!"  | Only the name.                                                                                                      |
| `spyder_drinking_flashback7`  | Captain            | "That's not true! I've been inside, I've explored it! ..."                                                               | Keep.                                                                                                               |
| `spyder_drinking_flashback8`  | Drinking Buddy 1   | "Dude, you're going to get yourself killed! That place is a death trap!"                                                 | "Dude, you're going to get hurt! That place is falling apart!"                                                      |
| `spyder_drinking_flashback9`  | Drinking Buddy 2   | "Yeah, and what about the rumors? You know, the ones about the mansion being haunted?"                                   | Only the name.                                                                                                      |
| `spyder_drinking_flashback10` | Captain            | "Pfft, don't be ridiculous! I don't believe in ghosts! I'm a... a... a treasure hunter! ..."                             | The same without the stammering.                                                                                    |
| `spyder_drinking_flashback11` | Drinking Buddy 1   | "Well, I guess we'll just have to wait and see if he makes it back in one piece!"                                        | Only the name.                                                                                                      |
| `spyder_drinking_flashback12` | Drinking Buddy 2   | "Yeah, or if he even remembers where he lives! Poor guy's going to have a killer hangover tomorrow!"                     | "Yeah, or if he even remembers the way home! Poor guy's going to be so tired tomorrow!"                             |
| `spyder_drinking_flashback13` | Captain            | "Treasure... mansion... adventure! I'm going to find it, I'm going to find it!"                                          | "Treasure! The mansion! Adventure! I'm going to find it!"                                                           |

To bring the flashback back, delete its two entries in `scripts/campaign/left-out-events.yaml` and run `npx tsx scripts/import-maps.ts spyder_flower_scoop`.

### Result for each fact

| Baseline                    | Same              | Differs                                                                           | Not checked                                 |
| --------------------------- | ----------------- | --------------------------------------------------------------------------------- | ------------------------------------------- |
| map/spyder_mansion          | B2 to B8          |                                                                                   | B1 at night (upstream's is from source too) |
| map/spyder_mansion_basement | B1 to B10         | The battle picture is grass, as in every house: no artist is named for upstream's |                                             |
| map/spyder_mansion_top      | B1 to B7, B9, B10 | B8: Mickey stands aside. The same battle picture                                  |                                             |
| event/lost-captain          | B1 to B6          |                                                                                   |                                             |
| battle/spyder_top_jackson   | B1 to B7, B9      | B8: Mickey stands aside, so Mickey's place in B4 too                              |                                             |

Wild monsters: 40,000 rolls of our table by day and by night give upstream's shares and levels. In the browser 8 came in 60 steps in the cellar and 4 in 40 on the
top floor. The inventory now calls `spyder_mansion_top` "differs", for Mickey's two events; the coordinator writes it again at the landing.

Walkability: no differences in all seven states. All 19 ways through a door, with those from Route A, lead to upstream's tile and direction.

### For a merge

`wip/routea` changes `scripts/campaign/left-out-events.yaml` too, in other places. The mansion's front door needs nothing from it.

## 2026-12-31: review, PASS

See QA.md. One fix: "no win over Koan" is not a safe sign for an old save. A player whose save is from the old Route A can go on behind Koan, and was then sent
back to Route 3 at every load. Now a win over any trainer of Route A or the mansion counts. Who came that way and saves in the mansion before any such win still goes to Route 3.

The inventory shows `mansion_top` as `differs`, for Mickey's two events. Both are in `scripts/campaign/left-out-events.yaml`.

The question about the drinking is still open. It is now with STORY-0290, also in `left-out-events.yaml`.
