# STORY-0287 QA

**Verdict: PASS** (2026-12-31, by a reviewer who did not build it). Nothing in the game was changed.

| Fact | Result | Evidence |
| --- | --- | --- |
| Map | PASS | Beside upstream's picture: the same. `qa/walkability.ts --live 24`: no differences |
| Doors, B2 | By the journal | Not played again, apart from the walkability check |
| Gift, B1 to B3 | PASS | One Vivipere 5, then only "Did you get Vivipere to morph yet?" |
| Full party of six ill monsters | PASS | It is in the shelter, healthy. A second talk gives none |
| Forms, B4 to B6 | PASS | By `petshop.test.ts` and the events, which are upstream's. Not played again |
| Keys at the gift | PASS | Mashed 9 s: one Vivipere. Held 6 s: one text. Escape opens no menu |
| A save in the middle of the talk | PASS | Before the gift: none, and the talk comes again and gives one |
| Shop, B1 to B4, B7, B8 | PASS | The list beside upstream's picture: the same. With too little money: "You can't afford that yet", nothing is bought |
| Party of six and a shelter of 30 | PASS | The full box becomes `Kennel_1`, the Fuzzlet is in the new one, also after save and load |

## How easily does a child lose money?

Calm taps, one each 1.5 s, with $1200: two or three for the texts, then the list opens. **One tap too many only opens "Select number", and Escape
closes it. Two too many buy the first monster for $500.** Two more buy the next one. With $1200, twelve taps bought two monsters. No text says that
something was bought: the monster only leaves the list. The money cannot come back, because the shop buys nothing, but the child has a monster at level 10.
A held key buys nothing. All as upstream.

## Is there a sign that nothing is missing?

**No.** Denzel asks the same for good, whatever form the child brings. No mission waits for it. The only help is the page of a caught Vivipere in the
Tuxepedia, which names all seven forms, but not that Denzel is done.
