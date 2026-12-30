# Todo: the name and the level touch in a party slot

- Fact: overlapping text was the reason for this story. In a slot the tail of g, y, p, q or j runs into the level below.
- Screen: `qa/slots-letters-touch.png`, the same at zoom 1, 5 and 7. Agnigon at level 100 and Legko at level 7 overlap by one pixel;
  Budaye at 10 and Eaglace at 88 touch. 109 of our 261 names reach into the line of the level.
- Upstream: `baseline/ui/party`, two lines in the slot that can be read apart.
- Ours: `src/game/ui/partyView.ts`, name at y - 1 and level at y + 6. The bag and the storage use the same slots.
- To see it: a party with agnigon level 100 and legko level 7, open TUXEMON.
- Done when no letter of the name touches one of the level, for all names with levels 1 to 100.
