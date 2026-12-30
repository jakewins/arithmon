# Journal

## 2026-12-30: built

- The baseline `battle/status-control` was recorded with STORY-0268, as Grabbed and Die Hard went with that one.
- The other 11 statuses: Flinching, Wild, Charmed, Confused, Stuck, Harpooned, Lockdown, Prickly, Feedback, Retaliate and
  Revenge. The generated list now has all 30 that a technique of the campaign gives.
- Conditions of techniques. What the foe's status forbids is grey in the menu, and choosing it says why ("Only while
  Rockat is asleep."). Upstream only has the grey. The other side does not choose it either.
- If the foe's status forbids each technique of a monster, it uses Struggle, on either side. Recharge is there as before.

### Differences by decision

- Prickly, Feedback, Retaliate and Revenge strike back as their records say. Upstream's never do (B10).

### Choices of ours

- A monster that loses its turn pays no Dark Power. A confused one pays for the technique that it really uses.
- A muddled monster can hit on the technique that was chosen, as upstream. Only then we leave out "gets muddled and
  not RAM!", as it does use Ram.
- Vorpal gives Revenge to the foe, and Undertaker gives it Prickly, as upstream's records say.

### Checked

- Tests with fixed dice for each status and each condition, with the numbers of the baseline.
- Running game: Petrify, Barking, Cat Calling, Terror, Riposte, Pollen Blast, Canine and Dreamwalk, and the refusal of a
  potion in lockdown. The potion is kept and the turn is not lost.
- 40,000 random battles of two against two, with the monsters' own techniques: the player always had a choice. One had no
  end within 1,500 turns, in which neither side could hurt the other faster than Solar Synthesis heals. No status caused it.

## 2026-12-30: review, passed

- In the same models as STORY-0268. Confused was counted apart: 20,000 turns with four techniques, as upstream's chances.
- Watched: harpooned monsters that faint as they go back or come in, both sides asleep for six turns, both faint by poison in one turn,
  Die Hard, and the refusals of a swap, an item and a technique.
- Keys in the running game, with a random status on both sides between turns: tapped, held and mashed, with hangs of up to 500 ms:
  about 190 turns, no action twice and no Dark Power lost.
