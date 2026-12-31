---
feature: The trade of one monster for another
kind: mechanic
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - tuxemon/event/actions/trading.py
  - tuxemon/trade_manager.py
  - tuxemon/states/transition_trading.py
setup:
  map: spyder_paper_town
  tile: [20, 13]
  variables: {}
  party: [[rockitten, 12], [budaye, 20], [nut, 5]]
  scale: 5
---

# Trading

`trading budaye,conileaf` gives a Conileaf for the monster whose id is in the variable `budaye`. `watch`, `skip`, `names`, `last`, `gone` and `status`
are the runs of `capture.py`. The traders are in `baseline/event/flower-city-trades`.

## Behavior

- **B1** At once, before the pictures: the new monster stands in the place of the old one, at the same level, with the experience of that
  level, full health, the last four techniques of its own list, the name of its kind, origin `traded` and bond 10 (watch).
- **B2** It counts as caught in the tuxepedia (watch).
- **B3** All that belongs to the old monster goes with it: health, a name of its own, a status such as poison, and its techniques. The new one has no
  status (watch: 5 of 111 HP; names; status).
- **B4** On black: the old monster in the middle for 1 s (at-005.png), it turns white until 3 s (at-020.png), the white shapes of the old one at a
  quarter and of the new one at three quarters of the width take turns until 6 s (at-035.png), and the new one gets its colors until 8 s
  (at-065.png). The file names are tenths of a second.
- **B5** Then `sound_confirm` and "You traded Budaye and received Conileaf!", with the names of the kinds (watch, names). Two presses close it:
  one for the text and one for the picture.
- **B6** Confirm or cancel during the pictures goes to the text (skip).
- **B7** The only monster can be traded (last).
- **B8** Without a monster in the variable (`no_choice`) nothing happens, and the event goes on (gone).

## Notes

- From source, not observed: the tune pauses from the start and goes on when the picture closes.
- From source, not observed: a variable in place of `conileaf` swaps two monsters that exist. The campaign has none of these.
- The rest of the event does not wait for the pictures (watch: `after` is set). In the campaign only `set_variable` follows.
