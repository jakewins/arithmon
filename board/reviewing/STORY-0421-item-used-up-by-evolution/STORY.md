# STORY-0421: item-used-up-by-evolution

## Description

An item that makes a monster evolve is gone after YES, and nothing said so. Each fossil is in the world once, so a child
could lose the Achievement Maniac's mission and a revived monster. Now the question says it. The words are ours:

| Cause       | Question                                                                    |
| ----------- | --------------------------------------------------------------------------- |
| A new level | "Allow evolution?", as before                                               |
| An item     | "The Lucky Bamboo will be used up. / Allow evolution?"                      |
| A fossil    | "The Rhincus Fossil will be used up. / There is only one. Allow evolution?" |

The rules and buttons stay: NO comes first and keeps the item.

## Acceptance Criteria

- [x] Each item that starts an evolution is named in the question. A new level asks as before.
- [x] Both fossils, and no other item, have "There is only one."
- [x] The longest names fit at 256x144 and 1024x576.
- [x] NO, also with mashed keys, keeps the item. YES uses it up.
- [x] The journal lists the items, and the other ways to lose something for good.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
- [ ] The `qa` skill, run by someone who did not write the change, gives PASS.
