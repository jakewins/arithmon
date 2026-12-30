import { existsSync, readFileSync, readdirSync } from "node:fs";
import { applyStatus } from "../game/combat/statusHandler";
import { beforeEach, describe, expect, it } from "vitest";
import { playMusic, resumePreviousMusic, stopMusic } from "../game/audio";
import { CombatMachine } from "../game/combat/machine";
import { MONSTER_SOUNDS, MUSIC_FILES, SOUND_FILES } from "../game/data/audio";
import { MONSTERS } from "../game/data/monsters";
import { Monster } from "../game/model/Monster";
import { session } from "../game/session";

const ROOT = "public/assets/audio";

describe("audio files", () => {
  const shipped = ["music", "sounds"].flatMap((dir) =>
    readdirSync(`${ROOT}/${dir}`).map((file) => `${dir}/${file}`),
  );

  it("credits every file we ship", () => {
    const credits = readFileSync("CREDITS.md", "utf8");
    const songs = shipped.filter((file) => !file.endsWith(".txt"));
    expect(songs.length).toBeGreaterThan(100);
    expect(songs.filter((file) => !credits.includes(`| \`${file}\` |`))).toEqual([]);
  });

  it("ships every file the game names", () => {
    const named = [...Object.values(MUSIC_FILES), ...Object.values(SOUND_FILES)];
    expect(named.filter((file) => file && !existsSync(`${ROOT}/${file}`))).toEqual([]);
  });

  it("knows the sounds of every monster", () => {
    expect(Object.keys(MONSTERS).filter((slug) => !MONSTER_SOUNDS[slug])).toEqual([]);
  });
});

describe("music around a battle", () => {
  beforeEach(() => {
    stopMusic();
    playMusic("music_town_theme", { fadePrevious: true });
    playMusic("music_battle_loop", { level: "battle" });
  });

  it("goes back to the map's tune after running away", () => {
    stopMusic();
    expect(session.musicPlaying).toBeNull();
    resumePreviousMusic();
    expect(session.musicPlaying).toBe("music_town_theme");
  });

  // An upstream quirk: the map's own event then changes it, but some maps have none.
  it("goes back to the battle tune after a win", () => {
    playMusic("music_win_battle_boss", { level: "battle" });
    stopMusic();
    resumePreviousMusic();
    expect(session.musicPlaying).toBe("music_battle_loop");
  });
});

describe("sounds of a battle", () => {
  it("plays a technique's sound only when it hits, and the win tune with the last faint", () => {
    const machine = new CombatMachine(
      Monster.spawn("rockitten", 30),
      Monster.spawn("pairagrin", 2),
    );
    expect(machine.intro().map((e) => e.sounds)).toEqual([["sound_woosh_1"], ["sound_cat_meow3"]]);
    let isHit = false;
    for (let turn = 0; turn < 50 && machine.state === "DECISION"; turn++) {
      machine.darkPower = 5;
      const events = machine.submitAction({ type: "fight", technique: "ram" });
      for (const event of events) event.apply?.();
      const attack = events.find((e) => e.type === "player_attack")!;
      const isMiss = attack.message.includes("missed");
      expect(attack.sounds ?? []).toEqual(isMiss ? [] : ["sfx_kick"]);
      isHit ||= !isMiss;
      if (machine.outcome === "win") {
        const faint = events.find((e) => e.type === "faint");
        expect(faint?.sounds).toEqual(["sound_woosh_1_faint"]);
        expect(faint?.music).toBe("music_win_battle_boss");
      }
    }
    expect(isHit).toBe(true);
    expect(machine.outcome).toBe("win");
  });

  it("plays the status sound when a sleeping monster misses its turn", () => {
    const machine = new CombatMachine(
      Monster.spawn("rockitten", 5),
      Monster.spawn("pairagrin", 40),
    );
    machine.intro();
    applyStatus(machine.enemy, "noddingoff");
    const events = machine.submitAction({ type: "fight", technique: "ram" });
    expect(events.find((e) => e.type === "turn_lost")?.sounds).toEqual(["sfx_pulse"]);
  });
});
