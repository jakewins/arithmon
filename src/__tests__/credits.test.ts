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

// Does a new file fail here? Add it to scripts/credits.json and run scripts/write-credits.ts.
it("credits every file that we ship", () => {
  const credits = readFileSync("CREDITS.md", "utf8");
  const files = [...shippedFiles(), "../favicon.png"];
  expect(files.length).toBeGreaterThan(1000);
  expect(files.filter((file) => !credits.includes(`\`${file}\``))).toEqual([]);
});
