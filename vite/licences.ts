import { readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { basename, dirname, join } from "node:path";
import type { Plugin } from "vite";

const REPO_URL = "https://github.com/jakewins/arithmon";
const LICENCE_FILE = /^(licen[cs]e|notice|copying)\b/i;

/** Publishes the licences and credits next to the game. */
export function publishLicences(root: string): Plugin {
  const read = (file: string) => readFileSync(join(root, file), "utf8");
  return {
    name: "publish-licences",
    apply: "build",
    generateBundle(_options, bundle) {
      const chunks = Object.values(bundle).filter((file) => file.type === "chunk");
      const libraryFiles = chunks
        .flatMap((chunk) => chunk.moduleIds)
        .filter((id) => id.startsWith("/") && id.includes("/node_modules/"));
      const emit = (fileName: string, source: string) =>
        this.emitFile({ type: "asset", fileName, source });
      // With .txt, because GitHub Pages offers a file without an ending as a download.
      emit("LICENSE.txt", read("LICENSE"));
      emit("libraries.txt", libraryNotices(root, libraryFiles));
      emit("credits.html", creditsPage(read("CREDITS.md")));
    },
  };
}

/**
 * The licence files of all packages that the game ships. Then the notices in `libraryFiles`, their
 * bundled JavaScript, because the build removes comments.
 */
export function libraryNotices(root: string, libraryFiles: string[]): string {
  const notices = new Map<string, string>();
  const collect = (packageFile: string) => {
    const { dependencies = {} } = JSON.parse(readFileSync(packageFile, "utf8")) as {
      dependencies?: Record<string, string>;
    };
    for (const name of Object.keys(dependencies)) {
      if (notices.has(name)) continue;
      const directory = packageDirectory(name, packageFile);
      const files = readdirSync(directory, { recursive: true, encoding: "utf8" })
        .filter((file) => LICENCE_FILE.test(basename(file)) && !file.includes("node_modules"))
        .sort();
      if (!files.length) throw new Error(`${name} has no licence file`);
      const texts = files.map(
        (file) => `${file}\n\n${readFileSync(join(directory, file), "utf8")}`,
      );
      notices.set(name, `==== ${name} ====\n\n${texts.join("\n\n")}`);
      collect(join(directory, "package.json"));
    }
  };
  collect(join(root, "package.json"));
  const inCode = new Set(libraryFiles.flatMap((file) => codeNotices(readFileSync(file, "utf8"))));
  return [
    "Arithmon contains these libraries. Each has its own licence.",
    ...notices.values(),
    "==== Code of others inside these libraries ====",
    ...inCode,
  ].join("\n\n\n");
}

/** Comments that name an owner or a licence. Not Phaser's own, which are on each of its files. */
function codeNotices(code: string): string[] {
  const comments = code.match(/\/\*[^]*?\*\/|(?:^[ \t]*\/\/.*\r?\n)+/gm) ?? [];
  return comments.filter((comment) => {
    const others = comment.replace(/.*(Phaser Studio|Photon Storm).*/g, "");
    return /copyright/i.test(others) || (others === comment && /@license/i.test(comment));
  });
}

function packageDirectory(name: string, fromFile: string): string {
  const places = createRequire(fromFile).resolve.paths(name) ?? [];
  for (const place of places) {
    const directory = join(place, name);
    try {
      readFileSync(join(directory, "package.json"));
      return directory;
    } catch {
      // Not installed here: try the next place.
    }
  }
  throw new Error(`${name} is not installed for ${dirname(fromFile)}`);
}

function creditsPage(creditsMarkdown: string): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<link rel="icon" type="image/png" href="./favicon.png" />
<title>Arithmon: credits and licences</title>
<style>
body { max-width: 60rem; margin: 0 auto; padding: 1rem; font: 16px/1.5 system-ui, sans-serif; color: #222; background: #fff; overflow-wrap: break-word; }
h1, h2, h3 { line-height: 1.2; margin: 2rem 0 0.5rem; }
code { font-size: 0.875em; overflow-wrap: anywhere; }
.table { overflow-x: auto; }
table { border-collapse: collapse; font-size: 0.875rem; }
th, td { border: 1px solid #ccc; padding: 0.25rem 0.5rem; text-align: left; vertical-align: top; }
</style>
</head>
<body>
<p><a href="./">Play Arithmon</a></p>
<h1>Credits and licences</h1>
<p>Arithmon is a browser version of <a href="https://github.com/Tuxemon/Tuxemon">Tuxemon</a>, with math problems.
Its art, story and monsters are from Tuxemon and its contributors.</p>
<ul>
<li>Our code is free software under the <a href="./LICENSE.txt">GNU General Public License</a>, version 3 or later.
Copyright (C) 2026 Jacob Davis-Hansson. It comes with no warranty. <a href="${REPO_URL}">Get the source code</a>.</li>
<li>Code and game data ported from Tuxemon: Copyright (C) 2014-2026 William Edwards, Benjamin Bean. Also GPL, version 3 or later.</li>
<li>Pictures, maps, music and sounds keep their own licences. The list is below.</li>
<li>Fonts: Press Start 2P by codeman38, with symbols from Noto Emoji added by JaskRendix,
<a href="./assets/font/OFL.txt">SIL Open Font License</a>.
<a href="https://copheemoth.itch.io/pizel">Pizel</a> by CopheeMoth,
<a href="https://creativecommons.org/publicdomain/zero/1.0/">CC0 1.0</a>.
<a href="https://fontstruct.com/fontstructions/show/1194671/minimal3x5">Minimal3x5</a> by kheftel,
<a href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a>.</li>
<li>The order of the math skills builds on the
<a href="https://github.com/learning-commons-org/knowledge-graph">Knowledge Graph</a>, provided by Learning Commons under the
<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a> license. We chose and changed skills for this game.</li>
<li><a href="./libraries.txt">Licences of the software libraries</a> in the game.</li>
</ul>
${toHtml(creditsMarkdown)}
</body>
</html>
`;
}

/** Converts the Markdown that CREDITS.md uses: headings, lists, tables, paragraphs, and `inlineHtml`. */
export function toHtml(markdown: string): string {
  const html: string[] = [];
  const lines = markdown.split(/\r?\n/);
  const takeWhile = (matches: (line: string) => boolean) => {
    const taken: string[] = [];
    while (lines.length && matches(lines[0])) taken.push(lines.shift()!.trim());
    return taken;
  };
  const isText = (line: string) =>
    line.trim() !== "" && !/^(#{1,6} |\||\s*([-*]|\d+\.) )/.test(line);

  while (lines.length) {
    const heading = lines[0].match(/^(#{1,6}) (.+)/);
    const item = lines[0].match(/^\s*([-*]|\d+\.) (.+)/);
    if (heading) {
      lines.shift();
      const [, { length: level }, text] = heading;
      const id = text
        .toLowerCase()
        .replace(/[^\w\- ]/g, "")
        .replace(/ /g, "-");
      html.push(`<h${level} id="${id}">${inlineHtml(text)}</h${level}>`);
    } else if (lines[0].startsWith("|")) {
      const [head, , ...rows] = takeWhile((line) => line.startsWith("|")).map(tableCells);
      const row = (cells: string[], tag: string) =>
        `<tr>${cells.map((cell) => `<${tag}>${inlineHtml(cell)}</${tag}>`).join("")}</tr>`;
      const body = rows.map((cells) => row(cells, "td")).join("\n");
      html.push(`<div class="table"><table>\n${row(head, "th")}\n${body}\n</table></div>`);
    } else if (item) {
      lines.shift();
      const text = [item[2], ...takeWhile(isText)].join(" ");
      html.push(`<ul><li>${inlineHtml(text)}</li></ul>`);
    } else if (isText(lines[0])) {
      html.push(`<p>${inlineHtml(takeWhile(isText).join(" "))}</p>`);
    } else {
      lines.shift();
    }
  }
  return html.join("\n").replace(/<\/ul>\n<ul>/g, "\n");
}

function tableCells(line: string): string[] {
  const cells = line
    .trim()
    .replace(/^\||\|$/g, "")
    .split(/(?<!\\)\|/);
  return cells.map((cell) => cell.trim().replace(/\\\|/g, "|"));
}

/** Code, links, bare addresses and bold text. */
function inlineHtml(text: string): string {
  const pattern =
    /`([^`]+)`|\[((?:`[^`]*`|[^\]])+)\]\(([^\s()]*(?:\([^\s()]*\)[^\s()]*)*)\)|<?(https?:\/\/[^\s<>]*[^\s<>.,;:)])>?|\*\*(.+?)\*\*/g;
  let html = "";
  let end = 0;
  for (const match of text.matchAll(pattern)) {
    const [whole, code, label, target, address, bold] = match;
    html += escaped(text.slice(end, match.index));
    end = match.index + whole.length;
    if (code) html += `<code>${escaped(code)}</code>`;
    else if (label) html += `<a href="${escaped(publicAddress(target))}">${inlineHtml(label)}</a>`;
    else if (address) html += `<a href="${escaped(address)}">${escaped(address)}</a>`;
    else html += `<strong>${inlineHtml(bold)}</strong>`;
  }
  return html + escaped(text.slice(end));
}

/** CREDITS.md can link to files of the repository, which are not all on the site. */
function publicAddress(target: string): string {
  return /^(https?:|#)/.test(target)
    ? target
    : `${REPO_URL}/blob/main/${target.replace(/^\.?\//, "")}`;
}

function escaped(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
