# Todo: Mute does not silence a tune that is fading out

`changeAudioSettings` sets the volume of the current tune only. The tune before it keeps its own volume node, so it is
heard until its fade ends. Upstream mutes the one music channel at once.

Measured at the output: mute 150 ms after a change from Paper Town's tune to Route 1's. The peak was 0.19, then 0.04 to
0.06, and silence came after about 0.8 s. Without a fade, mute is silent in less than 120 ms. A changed volume has the
same fault.

Show it: `playMusic` with `fadePrevious`, then `changeAudioSettings({ musicMuted: true })`, with an `AnalyserNode` on
the output.
