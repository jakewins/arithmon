# Todo: list-maps.ts does not name a broken file, and lets some faults through

Tried on a copy of the project:

- A cut-off JSON file, or one without `tilesets`, stops the script with a stack trace that names no map.
- An event with an action or condition that the game does not have passes. On the map that event stops half way, with the keys locked if it locked them. Upstream maps bring such actions, so say it as a warning.
- A new or renamed map gets `grass` without a word. That is safe, no battle breaks, but Route maps are `forest` here, and a rename would lose it unseen. Print the maps that got `grass` this way.

Good as they are: an external tileset, bad yaml and a missing image are refused with the map's name, and `maps.json` stays as it was.
