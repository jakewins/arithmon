import { readFileSync } from "node:fs";

/** The characters that a TrueType font can draw. Reads its Unicode table (`cmap` format 4). */
export function fontCharacters(path: string): Set<string> {
  const file = readFileSync(path);
  const font = new DataView(file.buffer, file.byteOffset, file.byteLength);
  const u16 = (at: number) => font.getUint16(at);

  const tables = Array.from({ length: u16(4) }, (_, i) => 12 + i * 16);
  const cmapEntry = tables.find((at) => file.toString("latin1", at, at + 4) === "cmap")!;
  const cmap = font.getUint32(cmapEntry + 8);
  const subtables = Array.from(
    { length: u16(cmap + 2) },
    (_, i) => cmap + font.getUint32(cmap + 8 + i * 8),
  );
  const table = subtables.find((at) => u16(at) === 4);
  if (table === undefined) throw new Error(`No format 4 table in ${path}`);

  const size = u16(table + 6); // Twice the number of segments.
  const [ends, starts] = [table + 14, table + 16 + size];
  const characters = new Set<string>();
  for (let at = 0; at < size; at += 2) {
    const delta = u16(starts + size + at);
    const offsetAt = starts + 2 * size + at;
    const last = u16(ends + at);
    for (let code = u16(starts + at); code <= last && code !== 0xffff; code++) {
      const start = u16(starts + at);
      const offset = u16(offsetAt);
      const listed = offset === 0 ? code : u16(offsetAt + offset + 2 * (code - start));
      if (listed !== 0 && (listed + delta) % 0x10000 !== 0) {
        characters.add(String.fromCharCode(code));
      }
    }
  }
  return characters;
}
