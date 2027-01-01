# Todo: other references to the old project, its makers and Linux (needs a decision)

None has a word from the word list. They are not faults.

## The project and its makers

| What the player reads | Where |
|---|---|
| "KERNEL ... Known as JAS-KERI-BIT from its creators." Probably short for people who made Tuxemon (Jaskrendix is one in upstream's credits) | `kernel_description`, monster page of Kernel |
| "It's open source, it's free, it's available for everyone to read, write and edit." About the Tuxepedia, part of the story | `spyder_cotton_tuxepediaintro`, cafe in Cotton Town |
| "Tuxepedia is great, isn't it? I'm one of the programmers. Tell me if you find any bugs." | `spyder_cotton_homemaker2`, same cafe |
| "Great work on Tuxepedia, my friend. You're our top contributor." | `spyder_cottontown_hacker1`, Cotton Town |
| "An open source technology that allows to morph tuxemon" | `booster_tech_description`, in `items.json` too |

Suggestion: change only the name in them. They fit the story.

## Linux

| What the player reads | Where |
|---|---|
| Random names for the player: Penguin, Linus, Ubuntu, Fedora, Solus, Debian (also Pulsar, Pebble, Zephyr, Indigo) | `src/game/event/ui/nameEntry.ts:28`, RANDOM on the name screen |
| "Kernel panic - not syncing: Fatal Machine check" | `spyder_pc_alert`, on computers in the bedroom, the cafes of Timber and Candy Town, the data center and the cathedral |
| "TM: Ubuntu", the technique Ubuntu | `items.json`, top floor of the mansion. Also a word of its own for kindness |
| Talk about kernels: "The kernel will be rebased.", "New long-term stable releases.", "Kernel vulnerability?" | `spyder_datacenter_bayliss1`, `_chomsky1`, `_chomsky2`, `_lagrange1`, `_lagrange2` |

Suggestion: leave them, or replace only the random names, because a child can get "Debian" as a name.

## In `en_US.po`, but the game does not use them

- `37707_computer`: "intended for Tuxemon developers only ... report any issues you find at https://tuxemon.org". With the word list alone this becomes a web address that is not ours ("arithmon.org"). Take care that the replacement leaves addresses alone, or decide on another text.
- `37707_sign_missing_foreign`: "PyGame - UnboundLocalError".
- `water_ending4`: "See you in the next Tuxemon mod."
- `xero_campaign`, `water_campaign`: "Tuxemon: Xero", "Tuxemon: Waves of Chaos", the names of two other campaigns. By the rule for the title screen: "Xero", "Waves of Chaos".
- `maamiexist3`: "There's a computer running Ubuntu."
- The header of the file: "Project-Id-Version: Tuxemon", the translators and the translation site. It is a credit, and no screen shows it. It should stay.
