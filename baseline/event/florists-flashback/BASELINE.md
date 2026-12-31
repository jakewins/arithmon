---
feature: Hillary's tale of the two florists
kind: event
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_timber_cafe.yaml
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_timber_cafe
  tile: [10, 5]
  variables: driver default (`POST_INTRO`)
  party: [[rockitten, 60]]
---

# Hillary's tale of the two florists

## Summary

Hillary, in the café of Timber Town, asks if the player wants to hear something. After YES two florists appear and speak for nineteen pages about poisoned flowers from Greenwash. The story doesn't need it.

"Output `yes`" is what `capture.py yes` prints, and so on.

## Behavior

- **B1** Hillary (10,4), facing up: "I overheard something interesting today, would you like to know?", then NO or YES, **with the mark on NO**.
- **B2** YES (output `yes`, the same from (10,5), (9,4) and (11,4)): the controls lock and the picture turns brown. Hillary walks to (9,5) and faces down: "Ah, I was sitting next to two florists and they were discussing something that caught my attention. It seems they're not too happy about..." (scene-1.png). Gluck appears at (7,6) facing right, Alex at (8,5) facing down (scene-2.png), and they speak in turn, Alex in the box on the right and Gluck in the one on the left:
  1. Alex: "I'm still fuming about what happened at Greenwash. I had to cancel a whole order of peonies because of the contamination." / "And now I'm worried that our customers will start to lose trust in us."
  2. Gluck: "I know, it's a nightmare. I've been trying to find alternative suppliers, but it's not easy." / "And to make matters worse, our orchid shipment was delayed again." / "I'm starting to think that we should just stick to locally-sourced flowers from now on."
  3. Alex: "But what's the point of having a flower that's just going to sit there and look pretty? Where's the soul in that?" / "I'm trying to create arrangements that are more than just visually appealing, but it's hard when we're dealing with subpar flowers."
  4. Gluck: "Soul? You're talking about flowers, Alex! They're just plants. But I do agree that our new bouquet design is really taking off." / "I've had several customers ask for it by name."
  5. Alex: "But that's just it - flowers aren't just plants. They're a way to connect with people, to make them feel something." / "And when we're working with low-quality flowers, it's hard to create that connection."
  6. Gluck: "I see what you're saying, Alex. But I think we're just making progress." / "We're finding new ways to make flowers more resilient and beautiful. And that's something to be proud of."
  7. Alex: "I hope so, Gluck. But I still have my doubts. What if we're messing with nature in ways we don't understand?"
  8. Gluck: "Well, I think we're just trying to make the best of what we have." / "And if that means using a little bit of science to make our flowers more amazing, then so be it."
  9. Alex: "I just wish we could go back to the way things were. When flowers were simple, and beautiful, and didn't need all this fuss."
  10. Gluck: "I understand where you're coming from, Alex. But I think we have to move forward." / "We can't just stick our heads in the sand and pretend that the world isn't changing."
- **B3** Gluck, then Alex, walk to the door and are gone. Then the picture is normal, Hillary goes back to (10,4), and the player is free where they stood. `florists_cafe` is `done`, `flashback` is `off`.
- **B4** Afterwards, also on later visits: "I'm glad I could share that with you. It's always interesting to see how people react to change."
- **B5** **NO is for good** (output `no`): nothing is said then, and from now on, also on later visits, only "No worries, it's not that important. Just some gossip about two florists."
- **B6** Cancel is not an answer: Hillary asks again the next time (output `back`).

## Reproduce

```bash
R="baseline/tools/run baseline/event/florists-flashback/capture.py"
$R yes; $R yes 9,4; $R yes 11,4; $R no; $R back
```
