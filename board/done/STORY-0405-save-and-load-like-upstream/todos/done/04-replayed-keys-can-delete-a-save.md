# A slow frame can replay key presses in the slot screens

`SaveSlotsScene` acts on every `keydown` event. When the page hangs for a moment, Phaser gives a scene the frame's whole queue again for each new event (see STORY-0544), so one press can count several times. STORY-0257's review saw this use up several potions in the bag.

Here it is worse: the question starts on OVERWRITE, and one replayed Up press can move it to DELETE before a confirm.

To do, after STORY-0257 has landed:

- Use the shared key guard from STORY-0257, and ignore keys once the screen is closing.
- Test with real keys and hangs of 150, 300 and 500 ms: Up then confirm, confirm twice, Down then confirm, in both screens and in the question. Each press must count exactly once.
- Add a test that fails without the guard.

This is from reading the code; reproduce it first.
