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

/** The files in the first column of the tables. */
const creditedFiles = (credits: string) =>
  [...credits.matchAll(/^\| `([^`]+)` \|/gm)].map((row) => row[1]);

const records: Record<string, { origin?: string }> = JSON.parse(
  readFileSync("scripts/credits.json", "utf8"),
);
/** CREDITS.md does not list the maps and events, or the files that are not from upstream as they are. */
const isUnlisted = (file: string) =>
  /^(maps|events)\/.*\.(json|yaml)$/.test(file) || records[file]?.origin !== undefined;

// Does a file fail here? Change scripts/credits.json and run scripts/write-credits.ts.
it("credits the art and sound that we ship, and nothing else", () => {
  const files = shippedFiles().filter((file) => !isUnlisted(file));
  expect(files.length).toBeGreaterThan(800);
  expect(creditedFiles(readFileSync("CREDITS.md", "utf8")).sort()).toEqual(files.sort());
});
