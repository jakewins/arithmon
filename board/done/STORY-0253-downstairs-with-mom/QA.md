# QA: downstairs with Mom, 2026-12-30: PASS

| Checked | Result |
|---|---|
| Order of Mom's events against upstream's `.tmx` | equal: mom1, 2, 4, 5, 6, 3 |
| Her texts in eleven states, with real keys | as `baseline/event/mom-later-lines` B2 to B6. With two at once: "Oh, you found yourself a tuxemon" before the captain's or the radio's, and the radio's before "Hello dear" |
| First talk, with nothing done and with all done | "Good morning sunshine!", and `spokenmom` is set |
| `qa/spyder-downstairs-test.ts` | 10 of 10, half of them beside another browser, load 50 to 75 |
| `walkToNpc` in `campaign-intro-playthrough.ts`, its only other user | passes |

Not checked: the first talk after loading a real old save (the variables were set by script). Walkability and doors were
not repeated; the change does not touch them.
