# Todo: the menu of the failed load loses quick presses

`MapWaitScene.update` looks at `isDown` once in each frame. With the processor slowed 6 times, 6 of 20 quick presses of Down moved the cursor. Use `onMenuKey` of `src/game/ui/keys.ts`, the shared guard, as the bag and the shop do. Close the listener before the scene starts another one. A key held since the door must still choose nothing (`map-faults.ts heldkeys`).

Small, in the same file or next to it: a file that never answers takes 19.5 s before the message, all of it on "Loading". Two attempts in place of three, for a file that stalled, give about 12.5 s. Keep the 6 s: slow lines need them. Leather Town arrives with 0.4 Mbit after 17 s and with 0.15 Mbit after 44 s, without a failure.
