# Journal

## 2026-12-30: built

- The baseline `battle/technique-special-effects` was recorded with STORY-0268. The part `aim` is new.
- `splash`, `healing`, `prop_healing`, `switch`, `photogenesis` and `remove` came with STORY-0267 and STORY-0268. The rest
  is here. The field `unbuilt` is gone, and the generator stops at an effect that it does not know.
- Hawk is a new record. No monster learns it, but Altitude ends with it.
- What takes longer than its technique is in the machine: hiding and coming back, the later hit of Combat Clone, and
  Pouch. A hidden monster is not drawn, and it always comes back in the same turn.
- The menu shows the power of the hit that ends Altitude and the others like it.

### Differences by decision or choice

Upstream makes these do nothing, or less than their records say, by plain faults. The rule from STORY-0268 is that the
records count, and I applied it here:

- Suck Poison gives the user's poison to the foe. Upstream only takes it away (B4).
- Combat Clone hits again three turns later, with the power 3 (B9).
- Pouch gives the player a point of Dark Power for each other technique, so up to 3 for a price of 2. Other monsters wait a
  turn less (B11). **This is our own reading and needs a decision.** Two monsters learn it, Taupypus at level 19 and Boxali.
- After Oven the monster comes back (B6).

As upstream plays, though a child may be surprised:

- Tooth for Tooth takes half of the foe's full health from both sides, so it can make its own user faint.
- Gold Digger takes no health. The player keeps the money however the battle ends. If the other side uses it, the player
  loses nothing.
- Altitude and the others like it cannot fail to hide, though they have an accuracy and a text for it.

### Checked

- Tests for each new effect, with fixed dice.
- Watched in the running game. Hiding: Altitude, Oven. Several hits: Stabilo, Rocky Barrage, Air Chain. Shares: Tooth for
  Tooth, Panjandrum. Splash: Flow, Flood. Element: Geyser, Electroplate. Healing: Mending, Refresh, Blossom. Ending a
  status: Feint, Starfall. Of these kinds there is only one technique: Gold Digger, Undertaker, Neutralize, Suck Poison,
  Combat Clone, Pouch, Scope and Solar Synthesis.
- 50,000 random battles of two against two. The player always had a choice. Three had no end within 1,500 turns, each with
  Solar Synthesis on the other side, which heals more than the last monster can take. Upstream has the same.

## 2026-12-30: review, passed

- In the same models as STORY-0267 and STORY-0268. The later hit of Combat Clone and hiding were watched apart.
- Solar Synthesis: up to City Park only Frances has it. 48,000 battles against her with twelve kinds of monster alone, and 24,000 with
  the starters, all ended. The longest took 302 turns, by a player who only used the strongest technique. A trainer's battle has no
  RUN, as upstream, so a child in such a battle has to go on or load the last save.
- Text: "Eyenemy has gotten amnesia." is about the wrong monster, as upstream.
- The first fight, the way from a new game to Cotton Town with keys only, Route 2 and City Park were played in the browser.

### Not checked

- Trainers after City Park, and trades.
