# Todo: A sleeping monster asks for no sound

Fact: sound-effects B10. Upstream plays `sfx_pulse` with "Pairagrin is nodding off to sleep." Ours shows "Pairagrin is
asleep!" (`status_gated` in `machine.ts`) and asks for no sound. Poison and burn do ask for it. Nobody hears the
difference while `sfx_pulse` is not shipped, but see below.

`sfx_pulse` can ship now, and so can four others. They are in Kelvin Shadewing's Sound Pack 1, which the author's page
http://www.kelvinshadewing.net/res/sounds offers under CC BY 3.0. The decoded sounds match (correlation 0.996 or more):
`pulse1`, `tornado1`, `bite1`, `blaster1`, `lightning1`. Add them to the Kelvin entry in `CREDITS` in
`scripts/import-audio.ts` and call it "Vol. 1, 2 and 3". `glitch` and `yehehe` still have no known source.

Show it: give the enemy `{ slug: "sleep", turnsRemaining: 3 }`, attack, and read the `sound_played` events.
