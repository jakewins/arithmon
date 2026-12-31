# Journal

## 2026-12-31: built

- Opening a hint starts the same wait as opening a problem or closing a hint. For the mouse and fingers nothing else was
  needed. For keys only the key that opened or closed the hint waits, so ENTER can still close a hint at once.
- `qa/menu-keys.ts` failed on H before the change and passes after it.
- Two taps 90, 190 and 280 ms apart, with H, mouse and finger (touch events of the browser), in normal frames and in frames
  of 250 and 500 ms: 27 of 27 opened the first hint, and a later tap the second. No real tablet was tried.
- `qa/math-variants.ts` taps through the hints quickly, so it waits now. `qa/math-keys.ts` passes as it was.

## 2026-12-31: Review passed

All facts are in [QA.md](QA.md).
