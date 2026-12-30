---
feature: Sarah's memory of her talk with Zoolander
kind: event
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_leather_town.tmx
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_leather_town
  tile: [10, 5]
  variables: driver default (`POST_INTRO`)
---

# Sarah's memory

## Summary

Sarah asks if the player wants to hear what is wrong with her girlfriend. YES shows the talk on the spot, in brown light. It gives
nothing and opens nothing. "Output `yes`" is what `capture.py yes` prints, and so on.

## Behavior

- **B1** Sarah (`spyder_leathermuseum_visitor`) stands at (10,2), facing down (before.png). A from (10,3), (9,2) and (11,2); she turns to the player.
- **B2** "Hey, what's up? I've been worried about my girlfriend lately. She's been acting really strange." / "Do you want to know
  what's been going on with her?", then NO and YES, in this order, with the mark on NO (yes-ask-1.png, yes-ask-2.png).

### YES

- **B3** The controls lock and the whole picture turns brown, color (102,51,0) at half strength (yes-1.png), by day. The music goes on.
- **B4** In order (output `yes`; yes-2.png to yes-11.png). The player stays where they are:

  1. Sarah, at the bottom: "Okay, I'll tell you. I was there..."
  2. Sarah walks to (7,3) and looks up. After a second Zoolander appears at (7,0) and walks down to (7,2).
  3. Zoolander, at the top: "I don't know, Sarah. I'm feeling really conflicted about the mine right now. We've been getting some..." /
     "unusual requests from our investors. Changes in our priorities."
  4. Sarah, at the bottom: "What's going on? You've been distant lately. Is everything okay? What kind of requests?"
  5. Zoolander, top: "I'm not supposed to say. But let's just say that our investors are very interested in the history of this place." /
     "I think they're looking for something specific. Something that could change everything."
  6. Sarah, bottom: "But what about the mine? What about the people who work here? You didn't know what would happen. You didn't
     know about the eggs."
  7. Zoolander, top: "That's no excuse. I should have known better. I should have thought about the consequences." / "I'm one of the ones who
     proposed diverting the river and draining the lake. I'm one of the ones who made this happen."
  8. Sarah, bottom: "You're doing the right thing now. You're trying to make it right. I'm here for you. We'll get through this
     together."
  9. Zoolander, top: "I hope so. I really do. But it's hard to shake off the feeling of guilt. It's hard to forget what we've done."
  10. Zoolander walks up to (7,0) and is gone. The light is normal again and the controls are free. Sarah walks back to (10,2) and
      looks down.

- **B5** Afterwards `sarah_flashback` is `done` and `flashback` is `off`. A gives "I'm worried. What if we can't fix this? What if it's too
  late?", also after another map. The memory never comes again.
- **B6** The start tile makes no difference to the scene, only to Sarah's path (outputs `side`).

### NO

- **B7** NO closes the menu without a word. The **next** A gives "No problem. I just thought you should know.", and the one after that asks B2
  again (output `no`).
- **B8** B closes the menu as well, but stores nothing: the next A asks B2 again at once (output `cancel`).

## Every branch

Create Sarah B1; Talk Sarah B2; Flashback B3 to B5; Talk Sarah Yes B5; Talk Sarah No B7.

## Looks like a fault upstream

- **The answer to NO comes one talk late** (B7).
- **At night the brown light does not come.** The picture stays blue as at night (night-2.png, output `night`). The scene never sets
  `flashback:on`, which would keep the night color of spyder.yaml away. It only sets `off` at the end.
- The text box at the top covers Zoolander's head (yes-2.png).

## Notes

- The same character also stands in the museum: STORY-0276.

## Reproduce

```bash
R="baseline/tools/run baseline/event/sarah-flashback/capture.py"
$R yes; $R no; $R cancel; $R night; $R side 9 2 right; $R side 11 2 left
```
