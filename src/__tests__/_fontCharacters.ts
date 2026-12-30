import { readFileSync } from "node:fs";

/** The characters that a TrueType font can draw. */
export function fontCharacters(path: string): Set<string> {
  return new Set(fontWidths(path, 1).keys());
}

/**
 * The width in pixels of each character that a TrueType font can draw, at a font size.
 * Reads its Unicode table (`cmap` format 4) and its widths (`hmtx`).
 */
export function fontWidths(path: string, fontSize: number): Map<string, number> {
  const file = readFileSync(path);
  const font = new DataView(file.buffer, file.byteOffset, file.byteLength);
  const u16 = (at: number) => font.getUint16(at);

  const tables = Array.from({ length: u16(4) }, (_, i) => 12 + i * 16);
  const findTable = (name: string) =>
    font.getUint32(tables.find((at) => file.toString("latin1", at, at + 4) === name)! + 8);
  const cmap = findTable("cmap");
  const subtables = Array.from(
    { length: u16(cmap + 2) },
    (_, i) => cmap + font.getUint32(cmap + 8 + i * 8),
  );
  const table = subtables.find((at) => u16(at) === 4);
  if (table === undefined) throw new Error(`No format 4 table in ${path}`);

  const unitsPerEm = u16(findTable("head") + 18);
  const widthCount = u16(findTable("hhea") + 34);
  const widths = findTable("hmtx");

  const size = u16(table + 6); // Twice the number of segments.
  const [ends, starts] = [table + 14, table + 16 + size];
  const characters = new Map<string, number>();
  for (let at = 0; at < size; at += 2) {
    const delta = u16(starts + size + at);
    const offsetAt = starts + 2 * size + at;
    const last = u16(ends + at);
    for (let code = u16(starts + at); code <= last && code !== 0xffff; code++) {
      const start = u16(starts + at);
      const offset = u16(offsetAt);
      const listed = offset === 0 ? code : u16(offsetAt + offset + 2 * (code - start));
      const glyph = (listed + delta) % 0x10000;
      if (listed !== 0 && glyph !== 0) {
        const width = u16(widths + 4 * Math.min(glyph, widthCount - 1));
        characters.set(String.fromCharCode(code), (width * fontSize) / unitsPerEm);
      }
    }
  }
  return characters;
}
