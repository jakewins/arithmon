# Todo: the 14 new pictures have no credits

`git diff main..HEAD` adds 14 pictures and changes neither `CREDITS.md` nor `public/assets/sprites/ATTRIBUTION.md`. The site is public.

- `public/assets/ui/bubbles/*.png` (12): upstream's `ATTRIBUTIONS.md`, line 793, gives "Bubbles", from https://opengameart.org/content/rpg-asset-pack, CC BY. That licence asks for the author's name, and upstream does not give one. The pack seems to be by BilouMaster, CC BY 4.0: this comes from a web search, and the reviewer could not open the page. Confirm it there. Check also that all 12 are from that pack, above all `tuxeball`: upstream added them in one commit (6b3c4bc8a) that names no source.
- `public/assets/ui/background/gradient_blue.png`: no entry in `ATTRIBUTIONS.md`.
- `public/assets/sprites/invisible.png`: no entry. It is an empty sheet, so making our own is enough.

To do: list each file with its source, author and licence. If a source stays unknown, say so as STORY-0241 does for eight map pictures, and ask the coordinator whether to ship it. `gradient_blue` can also be our own drawing.
