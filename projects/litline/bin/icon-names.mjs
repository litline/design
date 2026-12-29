import { brotliDecompressSync } from 'node:zlib';

/** Known tags of WOFF2, by their number. w3.org/TR/WOFF2/#table_dir_format */
const TAGS =
  'cmap head hhea hmtx maxp name OS/2 post cvt  fpgm glyf loca prep CFF  VORG EBDT EBLC gasp hdmx kern LTSH PCLT VDMX vhea vmtx BASE GDEF GPOS GSUB'.match(
    /.{4} ?/g,
  );

/** Tables of a WOFF2 file, as they are: the ones of the names have no transformation */
function tablesOf(file) {
  if (file.toString('latin1', 0, 4) !== 'wOF2') throw new Error('It is not a WOFF2 font');

  let at = 48;
  const number = () => {
    let value = 0;
    let byte;
    do {
      byte = file[at++];
      value = value * 128 + (byte & 127);
    } while (byte & 128);
    return value;
  };
  const tables = [];
  for (let left = file.readUInt16BE(12); left; left--) {
    const flags = file[at++];
    const known = flags & 63;
    const tag = known === 63 ? file.toString('latin1', at, (at += 4)) : TAGS[known]?.slice(0, 4);
    const version = flags >> 6;
    let length = number();
    // In these two, 3 is the one without a transformation. In the rest, 0
    if (/glyf|loca/.test(tag) ? version !== 3 : version !== 0) length = number();
    tables.push({ tag, length });
  }

  const data = brotliDecompressSync(file.subarray(at, at + file.readUInt32BE(20)));
  let start = 0;
  return new Map(tables.map(({ tag, length }) => [tag, data.subarray(start, (start += length))]));
}

/** Which character draws each glyph */
function charactersOf(cmap) {
  const characters = new Map();
  for (let i = 0; i < cmap.readUInt16BE(2); i++) {
    const table = cmap.subarray(cmap.readUInt32BE(8 + i * 8));
    if (table.readUInt16BE(0) !== 4) continue;

    const size = table.readUInt16BE(6);
    for (let at = 0; at < size; at += 2) {
      const end = table.readUInt16BE(14 + at);
      const first = table.readUInt16BE(16 + size + at);
      const delta = table.readUInt16BE(16 + size * 2 + at);
      const place = 16 + size * 3 + at;
      const offset = table.readUInt16BE(place);
      // The names are of letters, numbers and `_`
      for (let code = first; code <= Math.min(end, 126); code++) {
        const glyph = offset ? table.readUInt16BE(place + offset + (code - first) * 2) : code;
        if (glyph) characters.set((glyph + delta) & 0xffff, String.fromCharCode(code));
      }
    }
  }
  return characters;
}

/** Names of the icons that a font has: it draws one instead of the letters of its name (GSUB, ligatures) */
export function iconNames(file) {
  const tables = tablesOf(file);
  const characters = charactersOf(tables.get('cmap'));
  const names = new Set();
  const each = (table, at, act) => {
    for (let i = 0; i < table.readUInt16BE(at); i++) {
      act(table.subarray(table.readUInt16BE(at + 2 + i * 2)), i);
    }
  };
  const coverageOf = (table) => {
    const glyphs = [];
    const count = table.readUInt16BE(2);
    if (table.readUInt16BE(0) === 1) {
      for (let i = 0; i < count; i++) glyphs.push(table.readUInt16BE(4 + i * 2));
    } else {
      for (let i = 0; i < count; i++) {
        const end = table.readUInt16BE(6 + i * 6);
        for (let glyph = table.readUInt16BE(4 + i * 6); glyph <= end; glyph++) glyphs.push(glyph);
      }
    }
    return glyphs;
  };
  const read = (type, table) => {
    // 7 only says where the real one is
    if (type === 7) return read(table.readUInt16BE(2), table.subarray(table.readUInt32BE(4)));
    if (type !== 4) return;

    const firsts = coverageOf(table.subarray(table.readUInt16BE(2)));
    each(table, 4, (set, i) =>
      each(set, 0, (ligature) => {
        const glyphs = [firsts[i]];
        for (let n = 1; n < ligature.readUInt16BE(2); n++) {
          glyphs.push(ligature.readUInt16BE(2 + n * 2));
        }
        names.add(glyphs.map((glyph) => characters.get(glyph) ?? '?').join(''));
      }),
    );
  };

  const gsub = tables.get('GSUB');
  each(gsub.subarray(gsub.readUInt16BE(8)), 0, (lookup) =>
    each(lookup, 4, (table) => read(lookup.readUInt16BE(0), table)),
  );
  return names;
}
