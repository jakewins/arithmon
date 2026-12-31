# STORY-0551: double-tap-on-recharge

## Description

A child who taps twice on RECHARGE gives an answer to a problem that he has not read. The answer is
mostly wrong, and a wrong answer puts the skill back. This story also makes the rule for unseen keys
simpler, and stops the cursor of a question from moving with an arrow that is held from walking.

## Acceptance Criteria

- [x] A double tap on RECHARGE (up to about 0.3 s between the taps) does not answer the problem, with
      keys and with the mouse, also in slow frames. The time is real time from the first picture.
- [x] The same for a double tap that closes a hint. Digits and arrows after a hint count at once.
- [x] The first tap after the problem can be read counts.
- [x] `onMenuKey` itself ignores keys after confirm and back until the next picture. The calls that
      this makes superfluous are gone.
- [x] An arrow that was down before a window with choices opened moves nothing until it is pressed
      again. An arrow pressed after that repeats as before.
