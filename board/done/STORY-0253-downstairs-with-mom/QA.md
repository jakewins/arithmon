# QA: downstairs with Mom, 2026-12-30: PASS

| Checked | Result |
|---|---|
| Order of Mom's events against upstream's `.tmx` | equal: mom1, 2, 4, 5, 6, 3 |
| Her texts in eleven states, with real keys | as `baseline/event/mom-later-lines` B2 to B6. With two at once: "Oh, you found yourself a tuxemon" before the captain's or the radio's, and the radio's before "Hello dear" |
| First talk, with nothing done and with all done | "Good morning sunshine!", and `spokenmom` is set |
| An old save from before the slots, loaded on the title screen, its place changed to the kitchen | the first talk gives "Good morning sunshine!", the second "Oh, you found yourself a tuxemon" |
| `qa/spyder-downstairs-test.ts` | 10 of 10, half of them beside another browser, load 50 to 75 |
| `walkToNpc` in `campaign-intro-playthrough.ts`, its only other user | passes |

Not checked: the first talk after playing the whole intro by hand (the variables were set by script). Walkability was
not repeated; the change does not touch it.
