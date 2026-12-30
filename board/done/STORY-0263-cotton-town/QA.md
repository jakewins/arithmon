# QA: Cotton Town, 2026-12-30: PASS

Checked on `main` df664389 unless noted. Real browser, real keys.

## Old saves

Made on `main` b80d4e23 in played scenes, saved with its Save screen, loaded with the Load screen here. Each was played on through the
scoop, the café and Confused Guy until Route 2 opened.

| Save | Result |
|---|---|
| Route 1, before the town | each scene and gift once |
| the hacker just gone (at 23:00) | he does not come again |
| Mom still walking away, in the street | three items, she does not come again |
| in the café, before the talk (at 23:00) | the talk comes |
| in the café, after the talk | it does not come again |
| lost to Confused Guy, lost twice (both on b80d4e23 with this change) | no battle by itself, he asks again. On `main` the battle came at once |
| won after two losses, with the old answer still `yes` | no battle, only his last text |

In the scoop's gift the menu did not open between the variable and the Tuxeballs with YES. With NO it did, see "Found beside".

## Facts

| Checked | Result |
|---|---|
| Confused Guy | NO from four sides, he turns to the player. Lost twice from two sides: clinic, nurse, out, past him, no battle. Always pairagrin and capiti, level 2, upstream's moves. Won: $40, then one text from four sides |
| From Route 1 | all seven tiles by day, 21, 24 and 27 at 23:00, and back. The hacker comes once |
| Doors | all in and out, on upstream's tile and facing, Dryad's Grove too. The back door of house 2 only outward |
| `qa/walkability.ts --live`, also with `dragonscavedrokoro` | no differences, exit 0 |
| Hacker, Mom, road block, kernel scene with held and mashed keys, the first three also at 23:00 | each ends, the player walks on, nobody is left over |
| Leaving Mom through the café's door while she goes | three items, as baseline B9 |
| Whole town beside map.png and map-night.png, by pixels | only the monk, who wanders, and the frames of fountain and flowers differ |
| Upstream played again: `road-block back`, `hacker-intro scene 27`, `mom leave` | as written in the baselines |

## Changed in the review

- `qa/walkability.ts` knows `spyder_test_map` by name: a door to it must stay shut, and fails if it opens.
- STORY-0265 says that `add_tracker` is missing in Mom's scene, and that old saves must go by the phone in the bag.

## Found beside, not of this story

- Scoop, answer NO with mashed Escape and Space: the menu can open during the explanation. The gift stays five Tuxeballs. An earlier version of this note said ten: the script played YES first and most likely did not empty the bag.
  Seen on `main` b80d4e23, cause not looked for. Nothing is lost by it.

## Not checked

- XP of the battle, sounds, a cancelled question in the scoop as an old save.
- The builder's saves were not repeated. HP of Confused Guy's monsters differ from upstream until STORY-0409.
