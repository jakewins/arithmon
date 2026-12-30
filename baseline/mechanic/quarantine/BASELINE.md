---
feature: Quarantine: monsters taken away in Candy Town and given back
kind: mechanic
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - tuxemon/event/actions/quarantine.py
  - tuxemon/event/conditions/party_infected.py
  - tuxemon/event/conditions/has_kennel.py
  - mods/tuxemon/maps/spyder.yaml
  - mods/tuxemon/maps/spyder_candy_town.tmx
  - mods/tuxemon/maps/spyder_candy_cafe.yaml
  - mods/tuxemon/maps/spyder_candy_hospital1.tmx
  - mods/tuxemon/maps/spyder_candy_hospital2.tmx
  - mods/tuxemon/maps/spyder_candy_hospital3.tmx
setup:
  map: spyder_candy_town, the hospital's floors
  variables: driver default (`POST_INTRO`)
  party: rockitten 30, budaye 12, lambert 20, nut 7, for the hospital also agnite 9 and tweesher 3; for the cure two monsters at level 100
---

# Quarantine

## Summary

At the entry of Candy Town an enforcer takes every infected monster and puts it in a hidden box. Two come back in the hospital, the rest after the
cure. No monster is lost, but **a player whose whole party is infected and who never had a shelter is stuck for good** (see the faults).

"Output `gate some`" is what `capture.py gate some` prints, and so on.

## Behavior

### At the entry of Candy Town

- **B1** Stepping on the row (14..35,3) starts it, once (`confiscation_candy:yes`). Henrik comes: "Stop right there!", "We are taking all infected tuxemon to the Hospital to be
  quarantined", "until Greenwash develops a cure for the virus."
- **B2** What follows depends on the party (outputs `gate`):

  | Infected | What happens                                                                                                                                                                                                                                                                                                                                     |
  | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
  | none     | "Wow! I guess you get to keep them all", "... Uh ... I mean, good job keeping your tuxemon free from disease.", "You may go." (none-4.png). He leaves                                                                                                                                                                                            |
  | some     | "Ha! I mean, oh dear, your tuxemon are infected and must be quarantined.", "Hand them over now ..." (some-4.png), "Don't you even think of trying to steal your tuxemon back from the Hospital.", "The scanners are set up to reject all known tuxemon and human DNA!". The infected ones go to the box, the healthy ones stay. `party_sick:yes` |
  | all      | the same words, then the player is taken to the café, on (5,3), with an empty party (B3)                                                                                                                                                                                                                                                         |

  All of them set `confiscation_done:yes`. In the box they are immune, no longer infected.

- **B3** In the café, Nora: "Are you okay?", "I guess all your tuxemon were infected, so the Enforcers took them to the Hospital!". Then by the shelter on the PC:

  | Shelter                           | What happens                                                                                                                                                                                                                                                                                                          |
  | --------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
  | has a monster (`gate all box`)    | "You can use the PC to get out some non-infected tuxemon.", "Hold on, I'll lock the café door for a sec while you access the PC, don't want any unwanted Enforcers crashing the party.", "Once you've got your Tuxemon, I'll let the regulars back in." The player walks on with an empty party until they use the PC |
  | empty (`gate all empty`)          | "Oh dear, you're totally out of tuxemon.", "Well, I have this Nudiflot I don't really want.": a **Nudiflot 25** (all-empty-10.png, -11.png)                                                                                                                                                                           |
  | was never made (`gate all nobox`) | nothing, for ever: see the faults                                                                                                                                                                                                                                                                                     |

### In the box

- **B4** The box `quarantine` exists from the start of the campaign and is hidden: the PC does not show it (from the map's events, and `baseline/mechanic/full-party`). It is saved
  (output `hospital`, "after a load").

### In the hospital

- **B5** Garvan, on the first floor, at (1,11): "We didn't want these tuxemon to be seized, but while they're here we're going to look after them.", "Let's make the most of the situation."
  (smith-1.png). **One monster comes back, by chance**, immune. Trafford, on the second floor at (1,17), gives back another, after "Psst! Look familiar?". Each does it once.
- **B6** With a full party nothing comes back, and the chance is used up (output `hospital full`): the monster stays in the box until the cure.
- **B7** Without anything in the box they say the same and give nothing (from source: quarantine.py).

### The cure

- **B8** On the third floor, A at the table (5,6) from below: "It's the cure to the Spyder Bite infection!", "With this, you can cure your own and others' tuxemon." (cure-won-1.png). `hospitalcure`
  is `yes`. Billie comes, "Red, your meddling has become too much! Just let the authorities do their jobs!" (cure-won-3.png), with Budaye (Billie's first monster follows the player's choice), Cardinale, Eyesore
  and Viviphyta, all 40.
- **B9** After the battle the whole party is immune, **also after a loss** (outputs `cure won`, `cure lost`). After a win Billie wonders: "Wait ... your tuxemon aren't sick!", "...", "It was that simple?", "Then why did the
  Enforcers take our tuxemon instead of just curing them? ...". After a loss there are no words, and the player wakes at the last place.
- **B10** From then on the box `quarantine` can be seen on the PC, with all that are left in it (output `hospital`, "after the cure"). It costs nothing.

### The two conditions

- **B11** `party_infected` is `all`, `some` or `none`. For an empty party both `all` and `none` hold (output `empty`).
- **B12** With an empty party the wild monsters stay away: 400 steps in the grass of Route 3, no battle (output `empty`).

### Which scenes need an infected monster

- **B13** None. Candy Town has words for a healthy party, the scientists speak anyway, and the cure and Billie's fight come in every case. An infected monster only
  adds the seizure and the return of B5 (from the map's events: `party_infected` and `quarantine` stand only in Candy Town, the café and the hospital).

## Looks like a fault upstream

- **The player is stuck in the café for good** when all monsters are infected and the shelter was never made (output `gate all nobox`). The controls stay locked, and no key does
  anything, not even the menu (all-nobox-end.png). The party is empty. Only an older save helps. Upstream logs "Kennel doesn't exist." The shelter is made when the player first opens a PC or has
  a seventh monster. **The Botbot makes it easy**: it infects the whole party (`baseline/event/botbot-gift`, B3), and a player with at most five monsters gets no shelter from it.
- With a full party the scientists' gift is lost until the cure (B6), without a word.

## Notes

- The state of the party was set by the script; the scenes were played.
- The scenes in the town and the hospital in full belong to their own stories.

## Reproduce

```bash
R="baseline/tools/run baseline/mechanic/quarantine/capture.py"
for a in "gate some" "gate none" "gate all nobox" "gate all empty" "gate all box" "hospital room" "hospital full" "cure won" "cure lost" empty; do $R $a; done
```
