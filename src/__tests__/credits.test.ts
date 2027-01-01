import { readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
import { expect, it } from "vitest";

const ASSETS = "public/assets";

const shippedFiles = () =>
  readdirSync(ASSETS, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => relative(ASSETS, join(entry.parentPath, entry.name)))
    // The table of scripts/import-audio.ts starts its paths one level lower.
    .map((file) => file.replace(/^audio\/(.*\.(ogg|opus))$/, "$1"));

/** The files in the first column of the tables, and in the lists of maps and events. */
const creditedFiles = (credits: string) => [
  ...[...credits.matchAll(/^\| `([^`]+)` \|/gm)].map((row) => row[1]),
  ...[...credits.matchAll(/^(?:Maps|Events): .+$/gm)].flatMap(([list]) =>
    [...list.matchAll(/`([^`]+)`/g)].map((file) => file[1]),
  ),
];

// Does a file fail here? Change scripts/credits.json and run scripts/write-credits.ts.
it("credits the files that we ship, and no others", () => {
  const files = [...shippedFiles(), "../favicon.png"];
  expect(files.length).toBeGreaterThan(1000);
  expect(creditedFiles(readFileSync("CREDITS.md", "utf8")).sort()).toEqual(files.sort());
});
