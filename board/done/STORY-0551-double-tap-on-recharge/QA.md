# QA of STORY-0551: PASS

There is no baseline: upstream has no problems to solve. Measured in a browser, from the first picture.

| Check | Result |
| --- | --- |
| Arrow, digit, mouse and finger, at 320 and 400 ms, all kinds of problems | all count |
| The same with a finger, frames of +80 ms | all count |
| Two to four quick taps on RECHARGE (120 to 280 ms apart): key, mouse, finger | no answer |
| Two to four quick taps on an open hint: key, mouse, finger | only closes it |
| ENTER with the repeats of a keyboard, or a finger, down from before | no answer |
| Three taps on SUBMIT, then taps on "Not quite" | one answer, nothing after it |
| Up held while a question opens: museum, two pictures in the gallery, Scoop | the cursor stays |
| Down held while the list of the shop opens; Right or Down for a battle | the cursor stays |
| Down 120 to 330 ms after a question starts to open, ENTER 30 to 200 ms later | never the first answer |
| Quick taps, 90 to 200 ms apart: pause menu, party, saves, FIGHT | as on `main` |

Two taps on "? HINT" skip the first hint. It comes again after the last one, and the skill does not change.
