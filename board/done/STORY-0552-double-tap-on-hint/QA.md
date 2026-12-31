# STORY-0552 QA

**Verdict: PASS** (2026-12-31, by a reviewer who did not build it). Nothing was changed.

| Case                                                                                                       | Result                                                                                     |
| ---------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| Two taps 90, 190 and 280 ms apart, with finger, mouse and H, in normal frames and frames of 250 and 500 ms | 27 of 27 open the first hint, and a later tap the second                                   |
| Calm taps, 0.45 s apart, keys and mouse                                                                    | First, second, and the first again                                                         |
| ENTER closes a hint, H at once                                                                             | Opens the next                                                                             |
| Eight quick taps, keys and mouse                                                                           | The first hint stays, and nothing is answered                                              |
| Progress of the skill                                                                                      | Opening hints changes nothing, and the right answer counts the same with hints and without |
| `qa/menu-keys.ts`                                                                                          | All pass                                                                                   |

Who taps without a pause of 0.3 s stays on the first hint, as each ignored tap starts the time again. That is the rule of STORY-0551.

## The JSON files (ab953197)

- `format:check` looks at TypeScript in `src` and `qa`, the events and `tsconfig.json`, and never at JSON. So `.prettierignore` takes nothing away from it: a badly formatted `maps.ts` still fails.
- `list-maps.ts`, `generate-npcs.ts` and `generate-items.ts` write the files exactly as they are kept.

## Not checked

- A real tablet. The finger was the browser's touch events.
