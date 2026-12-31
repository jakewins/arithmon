# Journal

## 2026-12-31

**Why 0.3 s and not 0.2 s.** Android takes two taps within 0.3 s as a double tap, and desktops allow up
to 0.5 s. The problem is on the screen 10 to 40 ms after RECHARGE. So 0.2 s would let a second tap
through that comes 0.21 to 0.24 s after the first. With 0.3 s, taps up to about 0.31 s apart are safe.
Nobody reads a problem in 0.3 s, so no real answer gets lost. It is `DOUBLE_TAP_MS` in
`MathProblemScene`.

**What waits.** All keys and taps when a problem opens. When a hint closes, only ENTER, SPACE and Z
with the same key again, and taps with the mouse or a finger: a digit or an arrow after a hint counts
at once. A second tap that is ignored and then held does not answer either. The next problem never
opens within 3 s of an answer, because the battle menu comes in between.

**Before and after.** `qa/menu-keys.ts` has a double tap for a radio, a comparison and a number line,
and one with ENTER and one with the mouse on a hint. All five failed without the change and pass with
it. RECHARGE in a battle, taps 90, 130, 190 and 280 ms apart: answered 4 of 4 before, 0 of 4 after.
With the mouse, 90 to 280 ms: 0 of 9 after. At 320 ms a second tap counts.

**The simpler rule.** The time from which keys count is one for the whole game, and `onMenuKey` sets it
after confirm and back. The calls in the bag, the list of saves and the evolution are gone. Those in
the windows that open by themselves stay. In one slow frame only the first ENTER counts now, which
`keys.test.ts` says. An unseen ENTER opens the bank page of the phone again. That is harmless.

**An arrow held from walking.** `ChoiceMenu` asked if the key is down. Now it repeats only an arrow that
was pressed in the menu, as all other windows did already. Upstream lets it run: `hold_duration` in
`tuxemon/platform/events.py` counts from the press, also while walking, and `menu/input_handler.py`
moves the cursor when it is over the delay. (Read in the code, not played.) Ours differs on purpose. The new
check in `qa/menu-keys.ts` failed before and passes now.

**A changed check.** `qa/math-keys.ts` had a case in which a second ENTER right after a hint went on to
the next box. It is now ignored, so the case expects that.

**Checked with the last code.** `menu-keys`, `math-keys` in its three parts, `combat-recharge-math`,
`quiz-widget-spacing`, `math-variants` for three standards, `levelup-popup`, `route2-billie-test`, two
whole battles, 35 of 313 kinds of problems with held keys, and 22 flows through the menus with ENTER
held and with unseen ENTERs. One shows a real difference: the bank page. An arrow held from walking
moves nothing in the question, the monster choice, the name, the pause menu and its lists, the PC and
the battle.

**Review: pass, with fixes by the reviewer.**

- Three taps 200 ms apart answered the problem, because the third came after the 0.3 s. Now each ignored
  tap starts the time again. The checks in `qa/menu-keys.ts` tap three times.
- A finger in slow frames answered with the second tap: the tap was judged when it arrived, not when it
  happened. The same rule lost a tap at 306 ms, which was the sixth of "5 of 6". `filterTaps` now asks for
  the time of the event.
- Down while a window opens was lost, but ENTER up to 0.2 s later counted and took the first answer. `main`
  has this too. Now ENTER does not count for 0.3 s after a lost arrow, in all menus (`loseArrow`).
- `items.json` and `maps.json` were formatted by accident. They are as on `main` again.
- `keys.test.ts` had lost the case of several choices with a picture in between. It is back.

The error `reading 'drawImage'` is on `main` too. It comes when a script stops the battle while its problem
is open: the end of the problem then writes into the battle. In the game only the debug bridge does that.
