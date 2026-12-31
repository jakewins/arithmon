---
feature: Selby revives the two fossils
kind: event
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_greenwash_level2.tmx
  - mods/tuxemon/maps/spyder_tunnel_below.tmx
  - mods/tuxemon/db/mission/spyder.yaml
setup:
  map: spyder_greenwash_level2
  tile: [10, 16]
  variables: driver default (`POST_INTRO`), maniac_achievements yes
  party: [[rockitten, 5]], or six of them with `full`
---

# Selby and the fossils

## Summary

On Greenwash's second floor Selby turns a Rhincus Fossil into a Rhincus 30 and a Shammer Fossil into a Shammer 30, one at a time or both at once. All ways give the same two monsters. **None of them lets the Achievement Maniac's mission end**, for it wants a mark of each of two ways that exclude each other.

## Behavior

- **B1** Selby stands at (10,18), up. The first talk, whatever is in the bag: "Hello there, I suppose you are here to see my finest invention - the De-Fossilator." / "... No? You're here to investigate why the Greenwash staff went on strike" / "and got locked out by the Enforcers?" (hello-1.png). Nothing else happens; the next talk is B2.
- **B2** Each later talk begins with "While you're here you might as well see the De-Fossilator in action." (b-1.png). Then, with:

  | In the bag         | Text                                                                                      | After YES                                                                                              |
  | ------------------ | ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
  | nothing            | "Maybe another time then."                                                                | –                                                                                                      |
  | the Rhincus Fossil | "Ah, I see you have a toothed bird fossil. Shall I de-fossilate it?"                      | "It worked! The fossil turned into a Rhincus!", "Rhincus"                                              |
  | the Shammer Fossil | "Ah, I see you have an ancient dog fossil. Shall I de-fossilate it?"                      | "It worked! The fossil turned into a Shammer!", "Shammer"                                              |
  | both               | "Ah, I see you have two ancient fossils. Shall I de-fossilate both?" (b-2.png, b-ask.png) | "It worked! The fossils turned into a Shammer and a Rhincus!", "Shammer", "Rhincus" (b-4.png, b-5.png) |

- **B3** The question is YES and NO, with YES chosen. NO changes nothing, and Selby asks again (output `"n b"`).
- **B4** The monsters are of level 30, and the fossils leave the bag. With six in the party both go to the shelter (output `b full`), without a word about it.
- **B5** Every order, played. The player has both monsters at the end of each:

  | Order                           | Set                          | Never set                    |
  | ------------------------------- | ---------------------------- | ---------------------------- |
  | Rhincus, then Shammer (`"r s"`) | `got_rhincus`, `got_shammer` | `got_both_fossils`           |
  | Shammer, then Rhincus (`"s r"`) | `got_shammer`, `got_rhincus` | `got_both_fossils`           |
  | both at once (`b`)              | `got_both_fossils`           | `got_shammer`, `got_rhincus` |

- **B6** There is one of each fossil in the campaign: `spyder_tunnel_below` (16,33) and (2,38), once each. From source, not observed: a search of all `spyder*` maps.
- **B7** The mission wants `got_both_fossils:yes`, `got_shammer:yes` and `catgirl_candy_hastraded:yes` (`baseline/ui/missions` B7). By B5 and B6 nobody can have the first two.

## Every event

Create Fossilisator, Talk Fossilisator First B1; Talk Fossilisator Nothing, Rhincus, Shammer, Both B2, B3; Talk Got Rhincus, Got Shammer, Got Both B4, B5.

## Looks like a fault upstream

- B5 with B7: the mission can't be finished.
- With both fossils revived at once and both fossils in the bag again, Selby is silent (output `"n b"`, last visit). It can't happen in the campaign (B6).

## Reproduce

```bash
R="baseline/tools/run baseline/event/revive-fossils/capture.py"
$R "r s"; $R "s r"; $R b; $R "n b"; $R b full; $R "0 r"
```
