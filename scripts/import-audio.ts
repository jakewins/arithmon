/**
 * Copies the music and sounds of the spyder campaign from upstream, and writes
 * src/game/data/audio.ts and the audio part of CREDITS.md.
 *
 *   nix shell nixpkgs#ffmpeg -c npx tsx scripts/import-audio.ts
 *
 * A file ships only if CREDITS below names its author and licence. The rest is listed as left out.
 */
import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { basename, extname, join } from "node:path";
import { MONSTERS } from "../src/game/data/monsters";
import { TECHNIQUES } from "../src/game/data/techniques";
import { MOD, ROOT, readDb } from "./campaign/upstream";

const OUT = join(ROOT, "public/assets/audio");
const BATTLE_MUSIC = ["music_battle_loop", "music_win_battle_boss", "music_gameover"];
const TITLE_MUSIC = "music_main_theme";
/** Route D asks for this one by its file name, so the inventory does not list it. */
const ROUTE_D_MUSIC = "music_lunar_joyride";
/** Sounds that our code names itself. sfx_pulse is for statuses and swaps. */
const CODE_SOUNDS = ["coinecho", "sound_menu_select", "sfx_pulse"];
/** Different on purpose: nothing shows that upstream's menu sound, "sf3-sfx-menu-select", is free. */
const SUBSTITUTES: Record<string, string> = { sound_menu_select: "sound_terminal_03" };

interface FileRecord {
  slug: string;
  file: string;
}
interface TechniqueRecord {
  slug: string;
  sound: { sfx: string | null };
}
interface MonsterRecord {
  slug: string;
  types: string[];
  sounds?: { combat_call?: { sfx?: string }; faint_call?: { sfx?: string } };
}
interface Credit {
  work: string;
  author: string;
  licence: string;
  link: string;
  /** File names without extension. "reverse_x" counts as x. */
  files: string[];
}

const words = (text: string) => text.trim().split(/\s+/);
const RUBBERDUCK = "https://opengameart.org/users/rubberduck";
const YUBATAKE = { author: "Yubatake", licence: "CC BY 4.0" };
const CC0 = "CC0";

/** From upstream's ATTRIBUTIONS.md. The author's own page wins where the two differ. */
const CREDITS: Credit[] = [
  {
    work: "All of Us",
    author: "Eric Skiff",
    licence: "CC BY-SA 4.0",
    link: "http://EricSkiff.com/music",
    files: ["All of Us"],
  },
  {
    work: "Peasant Kingdom",
    author: "Spring",
    licence: "CC BY 3.0",
    link: "https://opengameart.org/content/peasant-kingdom",
    files: ["peasant_kingdom"],
  },
  {
    work: "Lunar Joyride",
    author: "FoxSynergy",
    licence: "CC BY 3.0",
    link: "https://opengameart.org/content/lunar-joyride-8-bit",
    files: ["lunar_joyride"],
  },
  {
    work: "Taking Poison",
    author: "Trevor Lentz",
    licence: "CC BY-SA 3.0",
    link: "https://opengameart.org/content/taking-poison",
    files: ["taking_poison"],
  },
  {
    work: "Jester Theme",
    author: "Hydrogene",
    licence: CC0,
    link: "https://hydrogene.itch.io/high-quality-8-bit-musics",
    files: ["Jester Theme"],
  },
  {
    work: "back34",
    author: "Tom Peter",
    licence: "CC BY-SA 3.0",
    link: "https://opengameart.org/content/8bit-style-music",
    files: ["back34"],
  },
  {
    ...YUBATAKE,
    work: "JRPG Collection",
    link: "https://yubatake.bandcamp.com/album/jrpg-collection",
    files: words("JRPG_battle_loop JRPG_gameOver JRPG_mainTheme JRPG_royalCourt_loop JRPG_town_loop"),
  },
  {
    ...YUBATAKE,
    work: "JRPG Collection 2",
    link: "https://yubatake.bandcamp.com/album/jrpg-collection-2",
    files: ["JRPG_docks_loop", "JRPG_mysticIsle", "JRPG_winBattleBoss"],
  },
  {
    work: "Generic 8-bit JRPG Soundtrack",
    author: "AVGVSTA",
    licence: "CC BY 3.0",
    link: "https://opengameart.org/content/generic-8-bit-jrpg-soundtrack",
    files: ["07 - Town", "10 - The Empire", "18 - Nighttide Waltz"],
  },
  {
    work: "Kelvin Shadewing's Soundpacks Vol. 1, 2 and 3",
    author: "Kelvin Shadewing",
    licence: "CC BY 3.0",
    link: "http://www.kelvinshadewing.net/res/sounds",
    // The packs on that page hold these sounds as WAV files with the same names.
    files:
      words(`pulse1 tornado1 bite1 blaster1 lightning1 babyAnimal babyPony birdSad bugThing cry1 cry2 frog iceBug oddGrowl owo robot robot2
      whistle boioing bounce bubble crumble crumble1 crumble2 drill flamethrower flamey flamey2
      forcefield freeze growl hop kick laser lightning sand shiney shpring squeak techyBeep`),
  },
  {
    work: "Tux Sound",
    author: "Hyperdriveguy, based on magellanic penguin by soundbytez",
    licence: "CC BY 3.0",
    link: "https://github.com/hyperdriveguy",
    files: ["Tux"],
  },
  {
    work: "splash-1.wav",
    author: "FreqMan",
    licence: "CC BY 4.0",
    link: "https://www.freesound.org/people/FreqMan/sounds/25819/",
    files: ["splash-1"],
  },
  {
    work: "cat-purr-twit5.wav, cat-meow3.wav",
    author: "Steffcaffrey",
    licence: CC0,
    link: "https://wiki.tuxemon.org/File:262310_steffcaffrey_cat-purr-twit5.wav",
    files: ["cat-purr-twit5", "cat-meow3"],
  },
  {
    work: "Sounds by josepharaoh99",
    author: "josepharaoh99",
    licence: CC0,
    link: "https://freesound.org/people/Jofae/",
    files: words("bite-cartoon-style creature-roar robotic-pig game-shot-light-gun"),
  },
  {
    work: "Superpowers Asset Packs",
    author: "Sparklin Labs",
    licence: CC0,
    link: "https://github.com/sparklinlabs/superpowers-asset-packs",
    files: words("Bark Steel_Clang Swords_Clash Woosh-1 Woosh-2"),
  },
  {
    work: "80 CC0 creature SFX, 1 and 2",
    author: "rubberduck",
    licence: CC0,
    link: "https://opengameart.org/content/80-cc0-creature-sfx",
    files:
      words(`bug_03 bug_05 bug_09 bug_12 burble_02 burp_02 cute_01 cute_02 cute_03 cute_04 die_04
      eat_01 eat_03 grunt_02 human_06 monster_05 monster_06 monster_16 monster_17 monster_19 misc_06
      misc_07 misc_10 misc_12 roar_03 roar_05 spit_01 spit_02 troll_01 troll_02 weird_09`),
  },
  {
    work: "Sounds by rubberduck",
    author: "rubberduck",
    licence: CC0,
    link: RUBBERDUCK,
    files: words("Misc_06_wood_and_metal Misc_07_metal Stones_04"),
  },
  {
    work: "50 CC0 sci-fi SFX",
    author: "rubberduck",
    licence: CC0,
    link: "https://opengameart.org/content/50-cc0-sci-fi-sfx",
    files: words("retro_beep_05 retro_beep_06 teleport_02 terminal_03"),
  },
  {
    work: "80 CC0 RPG SFX",
    author: "rubberduck",
    licence: CC0,
    link: "https://opengameart.org/content/80-cc0-rpg-sfx",
    files: words("spell_fire_06 spell_fire_07"),
  },
  {
    work: "Echo-gurgle-whoosh 1.wav",
    author: "Arthur",
    licence: "CC BY-SA 3.0",
    link: "https://opengameart.org/content/warp-sound-3",
    files: ["Echo-gurgle-whoosh_1"],
  },
  {
    work: "Foom_0.wav",
    author: "Bart K",
    licence: "CC BY 3.0",
    link: "https://opengameart.org/content/spell-4-fire",
    files: ["Foom_0"],
  },
  {
    work: "Growl1.wav",
    author: "Bart K",
    licence: "CC BY 3.0",
    link: "https://opengameart.org/content/6-monstrous-growls",
    files: ["Growl1"],
  },
  {
    work: "Ice.wav",
    author: "bart",
    licence: CC0,
    link: "https://opengameart.org/content/ice-spells",
    files: ["Ice"],
  },
  {
    work: "Insekt.ogg",
    author: "Tim Mortimer",
    licence: "CC BY 3.0",
    link: "https://opengameart.org/content/chirp-loop",
    files: ["Insekt001"],
  },
  {
    work: "coinecho.wav",
    author: "NenadSimic",
    licence: "CC BY 3.0",
    link: "https://opengameart.org/content/picked-coin-echo-2",
    files: ["coinecho"],
  },
];

const stem = (file: string) => basename(file, extname(file));
const size = (file: string, dir = OUT) => statSync(join(dir, file)).size;
const snake = (s: string) => s.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`);

function creditFor(file: string): Credit | undefined {
  const name = stem(file).replace(/^reverse_/, "");
  return CREDITS.find((c) => c.files.includes(name));
}

function encode(from: string, to: string, bitrate: string) {
  const quiet = ["-loglevel", "error", "-y"];
  const audio = ["-vn", "-map_metadata", "-1", "-c:a", "libopus", "-b:a", bitrate];
  const repeatable = ["-fflags", "+bitexact", "-flags:a", "+bitexact"];
  execFileSync("ffmpeg", [...quiet, "-i", from, ...audio, ...repeatable, to]);
}

interface Shipped {
  file: string;
  source: string;
  credit: Credit;
  changes: string;
}
const shipped = new Map<string, Shipped>();
const leftOut = new Map<string, string[]>();

/** Puts one upstream file below OUT. Returns its path there, or null if we may not ship it. */
function ship(folder: "music" | "sounds", record: FileRecord): string | null {
  const source = `${folder}/${record.file}`;
  const done = shipped.get(source);
  if (done) return done.file;
  const credit = creditFor(record.file);
  if (!credit) {
    leftOut.set(source, [...(leftOut.get(source) ?? []), record.slug]);
    return null;
  }
  const from = join(MOD, source);
  const base = `${folder}/${stem(record.file).replace(/[^A-Za-z0-9-]+/g, "_")}`;
  const isOgg = extname(record.file) === ".ogg";
  let file = `${base}.opus`;
  // Small Ogg sounds go as they are. Music, WAV and MP3 are too large or have padding.
  if (folder === "music" || !isOgg)
    encode(from, join(OUT, file), folder === "music" ? "64k" : "48k");
  const asIs = isOgg && (folder === "sounds" || size(source, MOD) <= size(file));
  if (asIs) {
    rmSync(join(OUT, file), { force: true });
    file = `${base}.ogg`;
    copyFileSync(from, join(OUT, file));
  }
  if ([...shipped.values()].some((s) => s.file === file)) throw new Error(`two files for ${file}`);
  const reversed = stem(record.file).startsWith("reverse_") ? "reversed by Tuxemon" : "";
  const changes = [reversed, asIs ? "" : "re-encoded as Opus"].filter(Boolean).join(", ");
  shipped.set(source, { file, source, credit, changes: changes || "none" });
  return file;
}

function shipAll(folder: "music" | "sounds", slugs: Iterable<string>) {
  const db = readDb<FileRecord>(folder);
  const files: Record<string, string | null> = {};
  for (const slug of [...new Set(slugs)].sort()) {
    const record = db.get(SUBSTITUTES[slug] ?? slug);
    if (record) files[slug] = ship(folder, record);
    else console.log(`upstream has no ${folder} record for ${slug}`);
  }
  return files;
}

const inventory = JSON.parse(readFileSync(join(ROOT, "board/campaign/inventory.json"), "utf8"));
const campaign = (kind: string) =>
  new Set<string>(inventory.catalog[kind].map((e: { slug: string }) => e.slug));

const techniques: Record<string, string> = {};
const wanted = new Set(CODE_SOUNDS);
const upTechniques = readDb<TechniqueRecord>("technique");
const campaignTechniques = campaign("techniques");
for (const slug of Object.keys(TECHNIQUES)) {
  const sfx = upTechniques.get(snake(slug))?.sound.sfx;
  if (!sfx) continue;
  techniques[slug] = sfx;
  if (campaignTechniques.has(snake(slug))) wanted.add(sfx);
}
const monsters: Record<string, { call: string; faint: string }> = {};
const upMonsters = readDb<MonsterRecord>("monster");
const campaignMonsters = campaign("monsters");
for (const slug of Object.keys(MONSTERS)) {
  const up = upMonsters.get(slug);
  if (!up) continue;
  const call = up.sounds?.combat_call?.sfx ?? `sound_${up.types[0]}_call`;
  const faint = up.sounds?.faint_call?.sfx ?? `sound_${up.types[0]}_faint`;
  monsters[slug] = { call, faint };
  if (campaignMonsters.has(slug)) wanted.add(call).add(faint);
}

// Stops here if ffmpeg is missing, before the old files are deleted.
execFileSync("ffmpeg", ["-version"], { stdio: "ignore" });
rmSync(OUT, { recursive: true, force: true });
mkdirSync(join(OUT, "music"), { recursive: true });
mkdirSync(join(OUT, "sounds"), { recursive: true });
const music = shipAll("music", [...campaign("music"), ...BATTLE_MUSIC, TITLE_MUSIC, ROUTE_D_MUSIC]);
const sounds = shipAll("sounds", wanted);
// The pack's own terms ask that this file goes with it, unchanged.
copyFileSync(join(MOD, "sounds/readme.txt"), join(OUT, "sounds/kelvin-shadewing-readme.txt"));

const table = (name: string, type: string, value: unknown) =>
  `export const ${name}: Record<string, ${type}> = ${JSON.stringify(value)};\n`;
const code = `/** Made by scripts/import-audio.ts from upstream's db. Do not edit. */

/** Upstream's name of a tune or sound to a file below assets/audio. null: no clear licence. */
${table("MUSIC_FILES", "string | null", music)}
${table("SOUND_FILES", "string | null", sounds)}
${table("TECHNIQUE_SOUNDS", "string | undefined", techniques)}
${table("MONSTER_SOUNDS", "{ call: string; faint: string }", monsters)}`;
const codePath = join(ROOT, "src/game/data/audio.ts");
writeFileSync(codePath, code);
execFileSync("npx", ["prettier", "--write", codePath], { cwd: ROOT });

const START = "## Music and sounds";
const creditsPath = join(ROOT, "CREDITS.md");
const rest = readFileSync(creditsPath, "utf8").split(START)[0].trimEnd();
const rows = [...shipped.values()]
  .sort((a, b) => (a.file < b.file ? -1 : 1))
  .map(({ file, source, credit, changes }) => {
    const { work, author, licence, link } = credit;
    return `| \`${file}\` | \`${source}\` | [${work}](${link}) | ${author} | ${licence} | ${changes} |`;
  });
const LICENCES: Record<string, string> = {
  "CC BY 3.0": "https://creativecommons.org/licenses/by/3.0/",
  "CC BY 4.0": "https://creativecommons.org/licenses/by/4.0/",
  "CC BY-SA 3.0": "https://creativecommons.org/licenses/by-sa/3.0/",
  "CC BY-SA 4.0": "https://creativecommons.org/licenses/by-sa/4.0/",
  CC0: "https://creativecommons.org/publicdomain/zero/1.0/",
};
const licences = Object.entries(LICENCES).map(([name, link]) => `[${name}](${link})`);
writeFileSync(
  creditsPath,
  `${rest}

${START}

Files below \`public/assets/audio/\`, from \`mods/tuxemon/\` in Tuxemon. Authors and licences are from
Tuxemon's \`ATTRIBUTIONS.md\` or the author's own page. A changed file keeps the licence of its original.
This part is written by \`scripts/import-audio.ts\`.

Licences: ${licences.join(", ")}.

| File | In Tuxemon | Work | Author | Licence | Changes |
|---|---|---|---|---|---|
${rows.join("\n")}
`,
);

const total = (files: string[]) => (files.reduce((n, f) => n + size(f), 0) / 1024).toFixed(0);
const files = [...shipped.values()].map((s) => s.file);
for (const s of shipped.values()) {
  const before = size(s.source, MOD);
  console.log(
    `${(size(s.file) / 1024).toFixed(1)} KB (was ${(before / 1024).toFixed(1)}) ${s.file}`,
  );
}
const inMusic = files.filter((f) => f.startsWith("music/"));
const inSounds = files.filter((f) => f.startsWith("sounds/"));
console.log(`music ${inMusic.length} files ${total(inMusic)} KB`);
console.log(`sounds ${inSounds.length} files ${total(inSounds)} KB`);
for (const [file, slugs] of leftOut) console.log(`left out: ${file} (${slugs.join(", ")})`);
