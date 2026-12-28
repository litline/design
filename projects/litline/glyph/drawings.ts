/** Lines of a glyph on a 24 × 24 grid. `lit` is the part that lights up when the glyph is `lit`. */
export interface LlGlyphDrawing {
  readonly ink: string;
  readonly lit: string;
}

const ring = (x: number, y: number, r: number) =>
  `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
const spark = (x: number, y: number, r: number) =>
  `M${x} ${y - r}l${r} ${r}l${-r} ${r}l${-r} ${-r}z`;

/** Symbols that Material Symbols does not have: kinds of records, lists and rules. */
export const LL_GLYPHS = {
  /** Many grooves. */
  album: {
    ink: `${ring(12, 12, 9)}M12 6.4a5.6 5.6 0 0 1 5.6 5.6M12 17.6a5.6 5.6 0 0 1 -5.6 -5.6`,
    lit: ring(12, 12, 1.9),
  },
  /** Fewer grooves than an album. */
  ep: {
    ink: `${ring(12, 12, 9)}M12 6.4a5.6 5.6 0 0 1 5.6 5.6`,
    lit: ring(12, 12, 1.9),
  },
  /** The wide hole of a 45. */
  single: { ink: ring(12, 12, 9), lit: ring(12, 12, 3.9) },
  /** Several records together. */
  compilation: {
    ink: `${ring(9.5, 12, 6.5)}M14.6 5.7a6.5 6.5 0 0 1 0 12.6M18.4 6.6a6.5 6.5 0 0 1 0 10.8`,
    lit: ring(9.5, 12, 1.6),
  },
  /** The needle on its groove: what is playing. */
  needle: {
    ink: 'M19 13.2a8 8 0 1 1 -8 -8M13.9 15.9a4 4 0 1 1 -2.9 -6.7',
    lit: 'M20.2 3.2L15 12.4',
  },
  /** Record that comes out of its cover. */
  cover: {
    ink: 'M3.5 5h11.5v14h-11.5z',
    lit: 'M18 6.6a6.5 6.5 0 0 1 0 10.8',
  },
  /** Not in any record yet. */
  uncatalogued: {
    ink: 'M8.9 3.5a9 9 0 0 1 6.2 0M18.9 6.2a9 9 0 0 1 1.9 4.2M20.4 15.2a9 9 0 0 1 -3.3 4.2M12.9 21a9 9 0 0 1 -5 -1M4.4 16.8a9 9 0 0 1 -1.2 -6.3',
    lit: ring(12, 12, 1.9),
  },
  /** What two sets share: two artists together, or a folder and a tag. */
  crossing: {
    ink: 'M12 6.7a6.2 6.2 0 1 0 0 10.6M12 6.7a6.2 6.2 0 1 1 0 10.6',
    lit: 'M12 6.7a6.2 6.2 0 0 1 0 10.6a6.2 6.2 0 0 1 0 -10.6z',
  },
  /** A list that a person puts in order. */
  playlist: {
    ink: 'M4 6.5h16M4 12h9M4 17.5h6',
    lit: `${ring(15.4, 17.4, 2.4)}M17.8 17.4v-7l2.7 1.4`,
  },
  /** A list that fills itself with a rule. */
  'smart-list': { ink: 'M4 6.5h16M4 12h9M4 17.5h6', lit: spark(17, 15.6, 3.7) },
  /** What comes next. */
  queue: { ink: 'M4 6.5h16M4 12h8M4 17.5h8', lit: 'M15.5 11.6l5 3.2l-5 3.2z' },
  /** Kept on this device: it plays with no network. */
  offline: {
    ink: 'M15.9 4a9 9 0 1 1 -7.8 0',
    lit: 'M12 3v11.4M8.2 10.8l3.8 3.8l3.8 -3.8',
  },
} as const satisfies Record<string, LlGlyphDrawing>;

export type LlGlyphName = keyof typeof LL_GLYPHS;
