# STORY-0404 QA

**Verdict: PASS, with two small fixes in the review** (2026-12-31, by a reviewer who did not build it)

| Fact | Result | Evidence |
| --- | --- | --- |
| A key held into a problem | PASS | 291 kinds of problems of all skills, 873 cases: ENTER, SPACE, Z and arrows, about 30 repeats a second, hangs of 0, 150, 300 and 500 ms. Nothing changes, and the next tap works. On `main` the same check fails in 15 of 42 cases |
| From RECHARGE in a real battle | PASS | Radio, comparison, dropdown, number line; hangs of 0 and 500 ms |
| Out of the hint, into the next menu, to the next problem | PASS | ENTER and SPACE held for up to 5 seconds: no answer, no attack |
| Time until a menu listens | PASS | 16 menus against `main`, medians of 4 or 5 tries on a busy machine. Windows with a border: 2 to 20 ms sooner. Others within 10 ms, but the skill screen 111 and 67 ms. One try each for a problem after RECHARGE: radio 39 and 39 ms, number line 66 and 45 ms |
| Taps on what he sees | PASS | 41 of 44 cases. The other 3 are quick taps on menus that he sees, which count on purpose |
| Buy, sell, overwrite, delete, use an item | PASS (delete fixed) | Each flow with calm taps, then with a held key, then with two ENTERs in each frame that is not drawn yet. The state after each step must be the same |
| PC: release, pick, disband, put away | PASS | The same |
| Evolution, technique to forget, machine and item in the bag | PASS (YES fixed) | The same |
| Skills, card, phone, options, missions, Tuxepedia, party, battle | PASS | The same. Phone and Tuxepedia: see "Left as it is" in the journal |
| Name entry | PASS | Normal, a hang of 300 ms, slow frames of 150 ms |
| New games | PASS | 12 with hangs up to 500 ms and 6 with quick taps: no tap lost, none stuck |
| Map that does not load | PASS | A held key and an unseen ENTER do not try again, a tap does |
| Watched gym battle | PASS | ENTER mashed and held all the time: it goes to its end, no menu opens |
| Regular scripts | PASS | `menu-keys`, `math-keys` (41 cases), title, level-up, shop, monster page, PC, recharge, character creation, two whole battles |

Touch: only the math screen takes it, and this story does not change it. Not checked: a real phone or slow computer, other browsers than Chromium.
