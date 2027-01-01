import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { libraryNotices, toHtml } from "../../vite/licences";
import { gamePlaceIn } from "../game/screen";

describe("credits page", () => {
  it("turns Markdown into HTML", () => {
    const html = toHtml(`# A & B

Two lines
of \`<text>\`.

- [one](https://a.b/c_(d))
  goes on
- two

| File | By |
|---|---|
| \`a*b*\` | [x](docs/x.md) **bold** |`);
    expect(html).toBe(`<h1 id="a--b">A &amp; B</h1>
<p>Two lines of <code>&lt;text&gt;</code>.</p>
<ul><li><a href="https://a.b/c_(d)">one</a> goes on</li>
<li>two</li></ul>
<div class="table"><table>
<tr><th>File</th><th>By</th></tr>
<tr><td><code>a*b*</code></td><td><a href="https://github.com/jakewins/arithmon/blob/main/docs/x.md">x</a> <strong>bold</strong></td></tr>
</table></div>`);
  });

  it("knows all the Markdown in CREDITS.md", () => {
    const html = toHtml(readFileSync("CREDITS.md", "utf8"));
    const text = html.replace(/<code>.*?<\/code>|<[^>]+>/g, "");
    expect(text.match(/.*(\]\(|\*\*|`|^\s*[|#>]|&lt;).*/gm)).toBeNull();
  });
});

it("ships the notices of all libraries, also of those inside Phaser", () => {
  const notices = libraryNotices(process.cwd(), ["node_modules/phaser/dist/phaser.esm.js"]);
  const owners = [
    "Phaser Studio",
    "Liam Brummitt",
    "Arnout Kazemier",
    "Eemeli Aro",
    "Agafonkin",
    "Gustavson",
  ];
  for (const owner of owners) expect(notices).toContain(owner);
});

describe("place of the credit line", () => {
  it.each([
    { name: "laptop", window: [1366, 650], zoom: 4, creditLine: "below" },
    { name: "room only at the sides", window: [1536, 730], zoom: 5, creditLine: "beside" },
    { name: "no room", window: [1280, 720], zoom: 4, creditLine: "below" },
    { name: "tiny", window: [200, 100], zoom: 1, creditLine: "below" },
  ])("$name", ({ window: [width, height], zoom, creditLine }) => {
    expect(gamePlaceIn(width, height, 22)).toEqual({ zoom, creditLine });
  });
});
