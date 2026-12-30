# Journal

## 2026-12-30: built

- The page has upstream's background, fonts and places now (baseline/ui/monster-info). We used an earlier
  version of the background, `tux_info_old.png` upstream.
- Upstream covers its own evolutions with long descriptions. Ours uses the thin font for the description, the
  evolutions or both when the large one does not fit.

Measured in the running game, from the drawn pixels of each text: 261 pages, no text on another text, an icon
or the picture, and none over a border. The description and the evolutions are at least 5 pixels apart. The
check reported 51 faults when the evolutions were moved on purpose. Large font for both texts on 191 pages,
thin description on 69, thin evolutions on 1 (Vivipere). By eye: `qa/worst-pages.png`.

At the Rockitten bin with real key presses: ESC, X, B, BACKSPACE and SPACE each close the page and the question
"Do you want ROCKITTEN?" follows. `qa/monster-info-viewer-test.ts` passes.

Differences from upstream, on purpose:

- Lines break 6 pixels earlier, before the border.
- Long texts are in the thin font, and the evolutions move up or down by a few pixels to stay clear.
- "No evolution" without upstream's colon.

Not changed: ENTER does not close the page, and upstream's confirm key does. It did not before either.

Not checked: other window sizes than the 1024x600 of the harness.

## 2026-12-30: review, PASS

See QA.md. ENTER closing the page is now a criterion of STORY-0404. No code changed.
