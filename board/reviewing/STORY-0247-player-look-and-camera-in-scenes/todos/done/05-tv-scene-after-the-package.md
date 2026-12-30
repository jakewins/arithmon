# Todo: the baseline misses the TV scene after the package scene

`baseline/mechanic/flashback` recorded the TV scene (B11 to B13) with no variables set. With `billie_grandma` at `done`, so after the package scene, upstream is different: the event "Default Template" of `spyder_paper_rival_downstairs.yaml` runs one frame after "TV Yes". It brings the player back and takes the tint away. Then the whole scene plays with the player visible at (6,8) and no tint (`qa/upstream-tv-after-package.png`; upstream driver: frame 322 "TV Yes", 323 "Default Template").

- On this branch the player is hidden and the screen tinted to the end of the scene, because our engine does not start an event while another holds the keys.
- With STORY-0237 merged on top, ours is as upstream: hidden for 28 ms, then visible without tint.

To do: add this case to the baseline (`capture.py tv` with `variables={"billie_grandma": "done"}`). When STORY-0237 is on `main`, rebase and check both orders. No code change is expected here.
