/**
 * Writes the part of CREDITS.md that names each picture, map and font, from scripts/credits.json.
 *
 *   npx tsx scripts/write-credits.ts
 *
 * Run it after you add, change or remove a file below public/assets. It stops on a file without an
 * entry. Never guess an artist or a licence: leave it out, and the table says "not recorded".
 */
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { basename, dirname, extname, join } from "node:path";
import { MOD, ROOT } from "./campaign/upstream";

interface Credit {
  /** Who made it. Not there if upstream and the wiki do not say. */
  by?: string;
  licence?: string;
  /** "L12" is a line of upstream's ATTRIBUTIONS.md, "wiki:Title@123" a wiki page and its revision. */
  found?: string[];
  /** For a file that upstream does not have as it is: what it is. */
  origin?: string;
}

const START = "## Pictures, maps and fonts";
const END = "## Music and sounds";
const ASSETS = join(ROOT, "public/assets");
const TILED_OR_YAML = [".json", ".yaml"];
const PIN = readFileSync(join(ROOT, "scripts/upstream.commit"), "utf8").trim();
const LIST = `https://github.com/Tuxemon/Tuxemon/blob/${PIN}/ATTRIBUTIONS.md?plain=1`;
const credits: Record<string, Credit> = JSON.parse(
  readFileSync(join(ROOT, "scripts/credits.json"), "utf8"),
);

const filesIn = (dir: string) =>
  readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name).slice(dir.length + 1))
    .sort();

const upstreamFiles = new Map(
  filesIn(MOD).map((file) => [readFileSync(join(MOD, file)).toString("base64"), file]),
);
/** The file in upstream with the same bytes. */
const sameInUpstream = (file: string) =>
  upstreamFiles.get(readFileSync(join(ASSETS, file)).toString("base64"));

const shipped = filesIn(ASSETS).filter(
  (file) => !/^audio\/(music|sounds)\/.*\.(ogg|opus)$/.test(file),
);
const isConverted = (file: string) =>
  /^(maps|events)\//.test(file) &&
  TILED_OR_YAML.includes(extname(file)) &&
  [".tmx", ".yaml"].some((ending) =>
    existsSync(join(MOD, "maps", basename(file, extname(file)) + ending)),
  );

const converted = shipped.filter((file) => isConverted(file) && !credits[file]);
const listed = shipped.filter((file) => !converted.includes(file));
const unknown = listed.filter((file) => !credits[file]);
if (unknown.length > 0) {
  throw new Error(`Add these files to scripts/credits.json:\n${unknown.join("\n")}`);
}
const gone = Object.keys(credits).filter(
  (file) => file !== "../favicon.png" && !listed.includes(file),
);
if (gone.length > 0) {
  throw new Error(`Remove these from scripts/credits.json, they do not ship:\n${gone.join("\n")}`);
}

const foundLink = (place: string) => {
  const line = /^L(\d+)$/.exec(place);
  if (line) return `[list, line ${line[1]}](${LIST}#L${line[1]})`;
  const page = /^wiki:(.+?)(?:@(\d+))?$/.exec(place);
  if (!page) return place;
  // The raw text, because the wiki answers "500" for the full page of a monster.
  const revision = page[2] ? `&oldid=${page[2]}&action=raw` : "";
  const url = `https://wiki.tuxemon.org/index.php?title=${encodeURIComponent(page[1])}${revision}`;
  return `[wiki: ${page[1]}](${url.replace(/\(/g, "%28").replace(/\)/g, "%29")})`;
};
const row = (file: string) => {
  const { by, licence, found } = credits[file];
  const places = (found ?? []).map(foundLink).join("; ");
  return `| \`${file}\` | ${by ?? "not recorded"} | ${licence ?? "not recorded"} | ${places} |`;
};

const tables = new Map<string, string[]>();
const notFromUpstream: string[] = [];
for (const file of listed) {
  const source = sameInUpstream(file);
  if (!source) {
    if (!credits[file].origin) throw new Error(`${file} is not in upstream: give its origin`);
    notFromUpstream.push(file);
    continue;
  }
  const title = `\`${dirname(file)}/\`, from \`mods/tuxemon/${dirname(source)}/\``;
  tables.set(title, [...(tables.get(title) ?? []), row(file)]);
}

const pictures = listed.filter((file) => file.endsWith(".png") && !notFromUpstream.includes(file));
const count = (test: (credit: Credit) => unknown) =>
  pictures.filter((file) => test(credits[file])).length;
const isInPart = ({ licence }: Credit) => licence?.includes("not recorded") ?? false;
const names = (files: string[]) => files.map((file) => `\`${file}\``).join(", ") || "none";

const text = `${START}

This part is written by \`scripts/write-credits.ts\` from \`scripts/credits.json\`. Paths start at \`public/assets/\`.

Of the ${pictures.length} pictures from Tuxemon:

- ${count((c) => c.by && c.licence && !isInPart(c))} have an artist and a licence.
- ${count((c) => c.by && isInPart(c))} have an artist, and a licence for only a part of the picture.
- ${count((c) => c.by && !c.licence)} have an artist, but no licence is recorded for them.
- ${count((c) => !c.by && c.licence)} have a licence, but no artist is recorded.
- ${count((c) => !c.by && !c.licence)} have neither: from Tuxemon, artist not recorded.

### Not from Tuxemon, or changed by us

| File | What it is | Who made it | Licence |
|---|---|---|---|
${[...notFromUpstream, "../favicon.png"]
  .map((file) => {
    const { origin, by, licence } = credits[file];
    return `| \`${file}\` | ${origin} | ${by} | ${licence} |`;
  })
  .join("\n")}

### Maps and their events

Converted by \`scripts/import-maps.ts\` from the file in \`mods/tuxemon/maps/\` with the same name, \`.tmx\` and \`.yaml\`.
The pictures in them are the tilesets below. Tuxemon names the authors of three maps only, and under older names,
so for these the author is not recorded.

Maps: ${names(converted.filter((file) => file.startsWith("maps/")))}.

Events: ${names(converted.filter((file) => file.startsWith("events/")))}.

${[...tables]
  .map(
    ([title, rows]) =>
      `### ${title}\n\n| File | Who made it | Licence | Found in |\n|---|---|---|---|\n${rows.join("\n")}`,
  )
  .join("\n\n")}
`;

const path = join(ROOT, "CREDITS.md");
const old = readFileSync(path, "utf8");
const end = old.indexOf(END);
if (end < 0) throw new Error(`CREDITS.md has no "${END}"`);
const start = old.indexOf(START);
const head = old.slice(0, start < 0 ? end : start).trimEnd();
writeFileSync(path, `${head}\n\n${text}\n${old.slice(end)}`);
console.log(`${listed.length} files listed, ${converted.length} maps and events`);
