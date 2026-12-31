---
feature: Ruff, the boy and his dad
kind: event
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_dryadsgrove.tmx
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_dryadsgrove
  tile: [25, 32]
  variables: driver default (`POST_INTRO`)
  party: [[rockitten, 30]]; `full` with five Nut 5 more, `return other` with a Wolffsky 25
---

# Ruff

## Summary

A boy who can't pay the vet gives away Ruff, a Wolffsky. The player can bring Ruff back later. **Whoever does so can't play on: the boy's thanks and the list of monsters come again without end.**

"Output `take`" is what `capture.py take` prints, and so on.

## Behavior

- **B1** With a hurt monster in the party, however little: "Hey, your monsters are in rough shape. I understand what you're going through." / "My WOLFFSKY got herself hurt, but we can't afford the doctor's fees just now to look after her. It's rough." (output `hurt`)
- **B2** With a healthy party: "Wow, your monsters look really healthy! That's so great." / "You must be rich to be able to look after them so well." / "Hey -- if I gave you my buddy RUFF, you'd look after her, right?" (ask-3.png), then YES or NO, with the mark on YES.
- **B3** YES: "_SNIFF_ I'm going to miss you, buddy. But it's for the best." / "Wolffsky". The party has a Wolffsky of level 10 named RUFF, male, noted as traded, for nothing. With a full party Ruff goes to the box "Kennel", and no text says so (output `full`).
- **B4** NO: "Oh. Yeah. Fair enough. It's real expensive, I know." One can ask again (output `no`). Cancel: no text, one can ask again (output `back`).
- **B5** Later without a Wolffsky in the party: "Hey, how's RUFF going? You're taking good care of her, right?"
- **B6** Later with one, and at least two monsters: the same page **twice**, then "Return RUFF to boy?", YES or NO, with the mark on YES (return-question.png). With a hurt monster the two pages of B1 come in between.
- **B7** NO: "_SNIFF_ I understand. It's easy to get attached, and RUFF looks like he's doing really well. Bye RUFF." Ruff stays, and the question comes again the next time (output `return no`).
- **B8** YES: "Oh wow! Oh wow! You just made my day. My week! My year! I missed RUFF so much." / "_SNIFF_ You're the best!", then the list of the party, where only a Wolffsky can be chosen. The one that is chosen is gone. There is **no reward**, and the boy never keeps Ruff at his side.
- **B9** **Then the same two pages and the list come again, and again** (without-end.png). In 60 seconds they came about twenty times, and the player had not one free moment; no key ends it (output `return yes`). It doesn't matter if a monster is chosen or the list is closed (output `return back`). The way out is to close the game; what wasn't saved is lost.

## Ours by design

Decided in STORY-0295.

- B8, B9: the thanks and the list come **once**. If the player closes the list, Ruff stays, and the boy can be asked again.
- B6, B8: only **the boy's own Wolffsky** can be chosen, and he asks only if that one is in the party. It carries his name as its owner (`Monster.owner`), also in the box, under another name, as another kind, and after a save and a load.
- If Ruff was traded away or released, is in the box, or is the player's only monster, there is just the page of B5.

## Looks like a fault upstream

- **B9**: "Return Ruff Yes" waits for `returnruff:yes` and never changes it.
- **Any Wolffsky can be given away for Ruff**: in the output `return other` the player's own Wolffsky of level 25 went, and Ruff stayed. Afterwards every further round takes another one, if it is chosen.
- B6: two events answer the same key, so the page comes twice.
- Ruff is "her" in five texts and "he" in one, and the monster is male.

## Notes

- Other Wolffsky live wild on Route A (`db/encounter/spyder_routea.yaml`).

## Reproduce

```bash
R="baseline/tools/run baseline/event/ruff/capture.py"
for m in take no back hurt full; do $R $m; done; for m in yes no back other; do $R return $m; done
```
