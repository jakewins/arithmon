# Todo: a tab that was open before a deploy can lock the player

Maps now load for as long as the tab is open, so old code gets the files of a newer version. We deploy many times a day.

Shown with a production build: the tab opened on version A, then the server changed to version B, where `spyder_paper_town.yaml` has a new event `lock_controls`, `brand_new_action`, `unlock_controls`. The player walks into town, the event stops at the action that the old code lacks (`Unknown action type`), and the player can never move again. Only a reload helps. The same test on `main` passes: it loads all maps at the start.

A second case: version B has no `spyder_paper_manor.json` any more (a map was renamed). The door says "This place did not load. Is the internet on?" each time. The player can go back and walk, but only a reload opens the way.

Suggestion, not tried: after the maps behind the doors, load the JSON and yaml of all other maps in the background, one by one. That is 393 KB in total with gzip, for 78 maps, and `main` loads them today. The tab then has one version of all maps after a short time, as before this story. No message, no reload and no new way to lose progress. Tilesets and characters can stay as they are. Check that it does not cost long frames, and that a door goes first.

A reload that the game asks for is worse: when STORY-0405 lands, a map change saves nothing.
