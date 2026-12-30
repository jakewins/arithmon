# STORY-0250 journal

## 2026-12-30: built, first half

The story was too big for one review. This half is the intro, the title, the pause menu and the options. The party, the
player's card, the techniques, the monster page and the tuxepedia are STORY-0411.

`src/game/ui/popup.ts` has the windows, lines and arrow that `SaveSlotsScene` had for itself, and `askYesNo`.

### baseline/ui/title

| Fact | Result |
|---|---|
| B1 intro | "Press Any Key" as upstream, but under the name of our game on the title's background, without the park. Browsers allow no sound before a key, so the tune starts with the key. |
| B2 any key | As upstream. A click works too. |
| B3 lines | New Game and Options, centred. No Battle, Minigame and Exit. 14 pixels apart and lower, with the names above. |
| B4 saves | See save-and-load below. |
| B5 keys | As upstream. |
| B6 15 seconds | As upstream: 15.1 s after the last key, and a key starts the time again. |
| B7 New Game | Not changed here. STORY-0251 has the campaigns. |
| B8 Exit | Left out: a page cannot close itself. |
| B9 Options | Opens our options, see below. |
| B10 to B15 | Left out: Battle and Minigame are not in this campaign. |

### baseline/ui/pause-menu

| Fact | Result |
|---|---|
| B1 start | SAVE, LOAD, OPTIONS, EXIT. PLAYER comes with its screen in 0411. |
| B2 TUXEMON, BAG | As upstream: with the first monster and the first item. |
| B3 order | As upstream, without NU PHONE and PLAYER. |
| B4 TUXEPEDIA | As upstream, with `app_tuxepedia`. It opens our old journal until 0411. NU PHONE is STORY-0265. |
| B5 column | As upstream: same edge (191 and 195), same spread, slides in. |
| B6 cursor | As upstream, for each of the entries. |
| B7 keys, sounds | Keys as upstream. Only the cursor calls a sound, from the code; not heard. |
| B8 close | As upstream. |
| B9 screens | As upstream. The menu hides behind SAVE and LOAD, see below. |
| B10 EXIT | Goes to the title, but asks first. |
| B11 world stands still | The player stops. Our tiles are not animated yet (0236). Walking characters were not watched. |
| B12 during a step | The menu opens in a step. That a locked control keeps it shut is from the code, not played. |
| B13 `menu` action | Not built. No map of this campaign uses it. |
| B14, B15 missions | STORY-0275. Ten lines were put in by hand: they fit, at upstream's places. |

### baseline/ui/options

| Fact | Result |
|---|---|
| B1 lines | MUTE MUSIC, MUSIC VOLUME, SOUND VOLUME. The others do nothing in our game. |
| B2 from the title | The same three lines. |
| B3 cursor, cancel | As upstream. |
| B4 mute | Only with confirm. The words change at once. |
| B5 volumes | As upstream: steps of 10 from 0 to 100, sliders, no number. |
| B6, B7 units | UNIT comes with the screens that show units, 0411. No hemisphere. |
| B8, B9 language, keys | Left out: one language and fixed keys. |
| B10 silent | From the code, not heard. |

### baseline/ui/save-and-load, the title

B20 to B22: as upstream, seen with a save and an autosave. B23 was checked in STORY-0405 and not again.

### Different on purpose

- The intro has no moving park: upstream's ATTRIBUTIONS.md names neither its artist nor its licence.
- The title shows "Arithmon" and "Tuxemon: Spyder and the Cathedral". Upstream shows no name.
- No Battle, Minigame, Exit, keys, language or hemisphere.
- EXIT asks "Go to the title? You lose what you did not save." and starts on NO. "Close" was the last line of our old
  menu, and a child who still looks for it there would lose the game. Upstream does not ask.
- The options from the title have the sound, so that a parent finds it before a game starts.
- Moving a volume does not unmute. Upstream plays again and still says that it is muted.
- "UNMUTE MUSIC" shows at once.
- The intro comes back after 15 seconds also when a screen was opened before. Upstream forgets it.
- The menu hides behind the save window, and the options stand left of the menu. Upstream lets the save window cut
  through the lines of the menu.
- Our small font is larger than upstream's letters, so it can be read at 256x144.
- Upstream's `base.po` has no text for "menu_unmute_music". We added "Unmute Music".

Dark Power and the math skills have no entry in these menus, so nothing had to move.

### Pictures and sounds

This story adds no file with a picture or a sound. It shows these, which the game had before:

| What | Source |
|---|---|
| `gradient_blue`, behind the intro and the title | Drawn by our code (`createGradientBlue`), no file |
| `ui/borders/borders.png`, `ui/arrow.png` | Upstream's `gfx`, since STORY-0244. ATTRIBUTIONS.md does not name them; CREDITS.md lists them under upstream's general licence |
| `music_main_theme`, `sound_menu_select` | See the table in CREDITS.md |

### Saves and the tuxepedia

Before this story the journal was always in the menu. Now it needs `app_tuxepedia` from the hacker in the Cotton café.
No save can be past that scene without the item, so nothing is given on load:

- The scene came in a7f0f6e (2026-05-17). In each version since, on every branch, `add_item app_tuxepedia` comes before
  `set_variable visitedcottoncafe:yes` in one list of actions with the controls locked. Nothing else ever set it.
- `add_item` kept unknown items until 103a85e (2026-12-30), and that commit brought the item. All versions of
  `save.ts` keep the whole bag.
- Nothing takes the item away: it cannot be sold or used up, and the old bag and shop did not list it.
- Without the variable the hacker still stands in the café and still gives it.

Played with saves in the old format: past the scene, TUXEPEDIA is there. Not yet there, it comes after the talk.

### Keys

12 fast presses on EXIT, and presses in and after hangs of 150 and 500 ms, never left the game. One Escape in such a
hang opens the menu and does not close it again. A held Escape opens it once.

### Not checked

Sound by ear, a browser other than Chromium, touch.

## 2026-12-30: review, needs fix

One todo: LOAD in the pause menu loses unsaved play after two presses, without a question. The rest passes; see QA.md.

Rebased on STORY-0239. The menu keeps its call for events that wait for `WorldMenuState`, when it opens and when a
screen closes. Played: `party_lost_hp` is right after both.

The claim about the tuxepedia holds, in git and with saves in the old format. A save from before the café scene has no
journal in the menu until that talk, as upstream.

`qa/text-substitution.ts` failed twice while another script ran, and passed three times alone.

The inventory was not regenerated, because the story does not pass yet.

## 2026-12-30: review passed

LOAD stays as upstream has it, by the coordinator's decision; QA.md has the finding. The todo is gone. Rebased on `main`
1f2727b, repeated the title, the sound and five scripts, and regenerated the inventory.
