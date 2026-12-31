---
feature: Greenwash's three flashbacks
kind: event
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_greenwash_level2.tmx
  - mods/tuxemon/maps/spyder_greenwash_level3.yaml
  - mods/tuxemon/maps/spyder_candy_cafe.yaml
setup:
  map: spyder_greenwash_level2, and spyder_candy_cafe for the third
  tile: [9, 2], [13, 2], [4, 7]
  variables: driver default (`POST_INTRO`)
  background: grass, as it comes along from Candy Town
  party: [[rockitten, 90], [nut, 90]], for a loss [[rockitten, 5]]
---

# Greenwash's flashbacks

## Summary

Three scenes on Greenwash's top floor, dark and brown, with an invisible player. Two start at computers on the second floor and can be played again; one is a soldier's tale in Candy Town's cafe, once. Each brings the player back to where it started, visible and free.

Pictures and outputs: `tape` in `baseline/map/spyder_greenwash_level2`, `incident` in `baseline/map/spyder_greenwash_level3`.

## Behavior

- **B1** The computers (9,1), Selby's machine, and (13,1), Dempsey, A from below: "Found a recorded conversation on PC. Play back?", then NO and YES, NO first.
- **B2** NO: nothing, and it can be asked again. YES: the scene, then the player stands on the same tile, facing up (outputs `tape dempsey`, `tape dempsey no`, `tape fossilator again`). Both can be played as often as wanted.
- **B3** All three: the layer 102:51:0:128 over everything, the player invisible and locked. Nobody has to press anything but A for the next page.
- **B4** **Selby's machine**: Looten (9,11), Selby (10,11), Chip (11,11) talk; Looten and Chip walk off to the stairs. **Nobody of them is in the picture**: the camera stays at the player's tile, (1,5), and shows an empty room (fossilator-1.png). The scene goes on for several seconds more with their walk, unseen. Dempsey's has a `camera_position`, this one has none.

  "Selby: I've done it! I've created a device that can reverse the fossilization process. It's a breakthrough, a scientific miracle." / "Looten: Incredible! This could be a game-changer. Imagine the possibilities. We could bring extinct creatures back to life." / "We could study them, learn from them, and even use them for our own purposes." / "Chip: But what about the ethical implications? Should we really be interfering with the natural order of things?" / "What if these creatures can't adapt to the modern world?" / "Looten: Ethics? We're scientists. Our job is to push the boundaries, to explore the unknown. And besides, this could be a lucrative venture." / "We can charge a premium for de-fossilating rare and valuable creatures." / "Selby: I understand your concerns, but I believe this technology could be used for good." / "We could use it to study extinct ecosystems, to learn about climate change, and even to help endangered species." / "Looten: That's a noble goal. But for now, let's focus on the potential profits." / "We can charge a premium for de-fossilating rare and valuable creatures. People will pay top dollar to have their own personal dinosaur." / "Selby: I just hope we're making the right decision."

- **B5** **Dempsey**: Dempsey (3,4) and Looten (4,4), both in the picture (dempsey-1.png), then both leave over the stairs.

  "Dempsey: I'm starting to think this whole thing is a bit out of control. The city's in chaos, and people are getting hurt." / "Looten: Out of control? What are you talking about? We're making progress. The fusion experiment is almost ready." / "Dempsey: At what cost? The city's in chaos, and people are getting hurt. And what about the ethics of it all?" / "Creating creatures that could potentially harm humans and the environment?" / "Looten: Ethics? In the grand scheme of things, a few casualties are a small price to pay for scientific advancement." / "We're pushing the boundaries of what's possible." / "Dempsey: I don't agree. We're playing God here. We're meddling with nature in ways we don't fully understand." / "Looten: And what's wrong with that? We have the power to create life, to shape the future. We're not just scientists; we're pioneers." / "Dempsey: Pioneers? Or mad scientists? We're crossing a line." / "Looten: You're just a pessimist. You'll see the benefits eventually." / "The creatures we create will revolutionize society." / "Dempsey: I hope you're right. But I'm starting to doubt it."

- **B6** **The incident**, from the soldier at (3,7) in Candy Town's cafe: "I've been having trouble sleeping, and it's all because of something I witnessed on a security monitor when I was working as a security officer." / "It's a story that's been weighing on my mind, and I'm not sure if I should share it." / "But if you're willing to listen, I'll tell you what happened.", NO and YES.
  - YES: "I was working the night shift at Greenwash, and I saw something on the security cameras that I'll never forget." / "It was a moment that changed everything, and I'm still trying to process what I saw...", then Looten, Moreau and Heidenstam at the table (incident-3.png): "Looten: Alright, let's initiate the fusion sequence. This is it, team. We're on the cusp of a major breakthrough." / "Moreau: I've been running the simulations, Looten, and I'm still seeing a 3% chance of catastrophic failure." / "Are we really sure we can contain this?" / "Heidenstam: What if the containment field collapses?" / "We could be looking at a chain reaction that destroys the entire facility." / "Looten: We've run the simulations, Moreau. We've accounted for every variable." / "The potential breakthroughs in energy production outweigh the risks." / "We have to take this chance." / "Heidenstam: It's not stabilizing! We're losing containment! The readings are off the charts!" / "Looten: Shut it down! Shut it down now!", all black (incident-13.png): "Looten: Oh God... what have we done? This is... this is not what we intended." / "Heidenstam: This is just the beginning. We have no idea what we've unleashed." Back in the cafe at (4,7), left, whatever side the player spoke from. Later: "I'm glad I could share that with you. It's been a burden to carry this secret."
  - NO: then, and for ever after: "It's probably for the best. It's not a story I like to think about, and I'm not sure I'm ready to relive it." **The scene is missed for good.** NO is the first choice.
- **B7** No scene changes anything else in the game.

## Looks like a fault upstream

- B4, the empty room.
- B6, one wrong key and the tale can't be heard.

## Reproduce

```bash
R="baseline/tools/run baseline/map/spyder_greenwash_level2/capture.py"; $R tape fossilator again; $R tape dempsey; $R tape dempsey no
R="baseline/tools/run baseline/map/spyder_greenwash_level3/capture.py"; $R incident; $R incident no
```
