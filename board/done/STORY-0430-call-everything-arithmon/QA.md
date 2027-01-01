# STORY-0430 QA

**Verdict: PASS** (2027-01-01). The second search found nothing. Todos 02 (pictures) and 03 (other references) stay open: the user decides.

## Read and compared by others

Reported by the coordinator, not repeated by the finder:

- Three readers, who did not make the changes, read 419 changed texts and found no fault. No event shows about 123 of them, so those were read beside their neighbours in the file, not in a conversation.
- Screens were compared before and after.
- Ten saves from before the change load with the same content.

## First search (c448aa78)

Found one hidden spelling ("Tu+em0n"), a text with the address tuxemon.org, and pictures and references that need a decision. The first two are fixed in c66fc8fe.

## Second search (c66fc8fe)

| Looked at | Result |
|---|---|
| All 5,252 texts, by script | The old word is only in the monster Tux, its move and its description |
| Each text before and after | 420 changed. 417 differ only by the word list. The other three are meant: the title, the broken text, the developer console |
| The opposite: "a arithmon", odd new words, changed keys or item slugs, save keys, events and maps | None. Keys and slugs are the same, in the same order |
| Credits | `README.md`, `LICENSE` and the page name Tuxemon as often as before, `CREDITS.md` two times more. It says that the name was changed, and that Tuxemon does not endorse Arithmon |
| Built site | Title "Arithmon". Only the credit line and `credits.html` name Tuxemon |
| 26 screens of `qa/screens.ts`, with phone, radio, trade, daycare and newborn | 0 layout faults, no old word |
| Battle menu | ARITHMON has room on both sides |
| Conversations on 14 maps, early to late (Paper Town to Candy Town and the dojo) | 58 texts, 22 with a new word. No old word |
| Evolution, question and end | No old word |
| `dragonbirth.png` | An egg and a bird, no words |
| `scripts/campaign/inventory.ts` | Writes the same files as before |
| `format:check`, `lint`, `tsc`, `test` (2,381), `build` | Pass |

## Not checked

- The messages for a slow map, a failed map and a failed save were read in the code, not seen on the screen. None names the game.
- The script could not reach many characters on those maps, and none in the last rooms (Scoop, Omnichannel). Their texts are in the search by script.
- `Tux.ogg` was not listened to.
