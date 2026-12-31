import { existsSync } from "node:fs";
import { expect, it } from "vitest";
import { allNpcs, getNpc } from "../game/data/npcs";
import { fighterArt, lookArt } from "../game/event/characterArt";
import { chosenLook } from "../game/event/playerLook";
import { session } from "../game/session";

it("has a picture for each character who could fight", () => {
  // A thing, such as a boulder, has no picture from the front.
  const people = allNpcs().filter((slug) => !getNpc(slug)?.staticProp);
  const without = people.filter((slug) => {
    const art = fighterArt(slug);
    return !art || !existsSync(`public/${art.path}`);
  });
  expect(without).toEqual([]);
});

// The looks of baseline/event/new-game B6. See ATTRIBUTION.md for why these are not upstream's battle pictures.
it.each([
  ["black_male", "adventurerblack"],
  ["white_male", "adventurer"],
  ["black_female", "brownheroine_brown"],
  ["white_female", "heroine"],
  ["gender_enby", "enbyasian"],
  ["gender_whatever", "penguin"],
])("shows the player in the chosen look: %s", (choice, look) => {
  const { player } = session;
  player.gameVariables.set("race_choice", choice);
  expect(chosenLook(player)).toBe(look);
  expect(existsSync(`public/${lookArt(look).path}`)).toBe(true);
});
