/**
 * How the Litline logos are drawn and how one turns into another. Pure geometry on a 48 × 48 grid:
 * no Angular and no imports, so `scripts/export-logos.mjs` runs this same file to write the SVGs.
 *
 * Every logo has two thin ink strokes and one solid lit core. Colors are never decided here:
 * each shape only says which part it is.
 */
export type LlPoint = readonly [number, number];
/** A place the line goes through and the direction it has there. */
export type LlStep = readonly [LlPoint, LlPoint];
export interface LlStroke {
  readonly points: readonly LlPoint[];
  /** Radius of its corners. */
  readonly corner?: number;
}

export interface LlAppLogo {
  readonly name: string;
  /** Any CSS color. Use a token so it follows the theme. */
  readonly color: string;
  /** The two thin strokes, in the order and direction the line draws them. */
  readonly ink: readonly [LlStroke, LlStroke];
  /** Where the line comes to rest. */
  readonly core: LlStep;
  /** The core opens into this face at the end, instead of staying a line. */
  readonly face?: readonly [LlPoint, LlPoint, LlPoint, LlPoint];
  /** Ways out of the Litline logo, up to the first stroke. The smoothest one wins. */
  readonly exits: readonly (readonly LlStep[])[];
  /** The app it is built on. The line can go straight from the logo of that one to this one. */
  readonly on?: LlAppLogo;
  /** Steps between the last stroke and the core. */
  readonly via?: readonly LlStep[];
}

export interface Shape {
  readonly part: 'ink' | 'core' | 'light';
  readonly d: string;
  /** Stroke width. Filled shapes use it to round their corners. */
  readonly width: number;
  readonly filled: boolean;
  readonly transform: string | null;
  readonly opacity: number;
}

/** The unit is 1.7: thin strokes measure two and cores three. */
export const THIN = 3.4;
export const SOLID = 5.1;
/** Below this size, in px, logos use their compact drawing. */
export const COMPACT_BELOW = 40;

const TAN30 = Math.tan(Math.PI / 6);
const LIGHT_RADIUS = 6;
/** Moment when a core with a face starts to open. */
const LANDING = 0.8;

// ---------------------------------------------------------------- vectors and lines

const lerp = (a: LlPoint, b: LlPoint, t: number): LlPoint => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
];
const distance = (a: LlPoint, b: LlPoint) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const direction = (a: LlPoint, b: LlPoint): LlPoint => {
  const length = distance(a, b) || 1;
  return [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
};
const along = (p: LlPoint, u: LlPoint, length: number): LlPoint => [
  p[0] + u[0] * length,
  p[1] + u[1] * length,
];
const last = <T>(list: readonly T[]) => list[list.length - 1];

function curve(a: LlPoint, b: LlPoint, c: LlPoint, d: LlPoint, steps: number): LlPoint[] {
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps;
    const u = 1 - t;
    const at = (k: 0 | 1) =>
      u ** 3 * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t ** 3 * d[k];
    return [at(0), at(1)] as const;
  });
}

/** Start, controls and end of the curve that replaces each corner. */
function corners({ points, corner = 0 }: LlStroke) {
  return points.slice(1, -1).map((p, i) => {
    const before = points[i];
    const after = points[i + 2];
    // Half of a stretch shared with another corner, almost all of a loose end.
    const reach = (q: LlPoint, loose: boolean) =>
      Math.min(corner, distance(p, q) * (loose ? 0.92 : 0.5));
    const from = along(p, direction(p, before), reach(before, i === 0));
    const to = along(p, direction(p, after), reach(after, i === points.length - 3));
    return [from, lerp(from, p, 0.62), lerp(to, p, 0.62), to] as const;
  });
}

const flatten = (stroke: LlStroke): LlPoint[] => [
  stroke.points[0],
  ...corners(stroke).flatMap(([a, b, c, d]) => curve(a, b, c, d, 14)),
  last(stroke.points),
];

/** Distance from the start to every point. */
function measure(points: readonly LlPoint[]): number[] {
  const lengths = [0];
  for (let i = 1; i < points.length; i++) {
    lengths.push(lengths[i - 1] + distance(points[i - 1], points[i]));
  }
  return lengths;
}

function slice(points: readonly LlPoint[], lengths: readonly number[], from: number, to: number) {
  const at = (length: number): LlPoint => {
    const i = Math.max(
      1,
      lengths.findIndex((l) => l >= length),
    );
    if (length >= last(lengths)) return last(points);
    return lerp(
      points[i - 1],
      points[i],
      (length - lengths[i - 1]) / (lengths[i] - lengths[i - 1] || 1),
    );
  };
  return [at(from), ...points.filter((_, i) => lengths[i] > from && lengths[i] < to), at(to)];
}

/** Smooth curve that leaves the end of a line and arrives at the start of another. */
function link(a: readonly LlPoint[], b: readonly LlPoint[]): LlPoint[] {
  const from = last(a);
  const to = b[0];
  const out = direction(a[a.length - 2], from);
  const into = direction(to, b[1]);
  const turn = 1 - (out[0] * into[0] + out[1] * into[1]);
  const pull = distance(from, to) * (0.36 + 0.155 * turn);
  return curve(from, along(from, out, pull), along(to, into, -pull), to, 40);
}

function linkThrough(steps: readonly LlStep[], a: readonly LlPoint[], b: readonly LlPoint[]) {
  const stops: (readonly LlPoint[])[] = steps.map(([p, u]) => [p, along(p, u, 0.01)]);
  let from = a;
  const path: LlPoint[] = [];
  for (const to of [...stops, b]) {
    path.push(...link(from, to).slice(path.length ? 1 : 0));
    from = to;
  }
  return path;
}

/** Cost of a route: a bit for its length and a lot for its sharp turns. */
function cost(points: readonly LlPoint[]): number {
  const lengths = measure(points);
  const step = 2;
  const samples = Array.from(
    { length: Math.floor(last(lengths) / step) + 1 },
    (_, i) => slice(points, lengths, i * step, i * step)[0],
  );
  let sharp = 0;
  for (let i = 1; i < samples.length - 1; i++) {
    const a = direction(samples[i - 1], samples[i]);
    const b = direction(samples[i], samples[i + 1]);
    const angle = Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1])));
    sharp += Math.max(0, angle - 0.3) ** 2;
  }
  return last(lengths) * 0.02 + sharp * 3;
}

// ---------------------------------------------------------------- svg

const n = (value: number) => String(Math.round(value * 100) / 100);
const xy = (p: LlPoint) => `${n(p[0])} ${n(p[1])}`;
const polyline = (points: readonly LlPoint[]) => `M${points.map(xy).join('L')}`;

/** Same line as `flatten`, with real curves instead of short segments. */
function strokePath(stroke: LlStroke): string {
  const bends = corners(stroke).map(([a, b, c, d]) => `L${xy(a)}C${xy(b)} ${xy(c)} ${xy(d)}`);
  return `M${xy(stroke.points[0])}${bends.join('')}L${xy(last(stroke.points))}`;
}

/** Diamond with soft corners, centered on 0 0. */
function diamond(radius: number): string {
  const q: LlPoint[] = [
    [0, -radius],
    [radius, 0],
    [0, radius],
    [-radius, 0],
  ];
  const start = lerp(q[3], q[0], 0.5);
  const points = [start, ...q, start];
  const bends = corners({ points, corner: radius * 0.2 });
  return `M${xy(start)}${bends.map(([a, b, c, d]) => `L${xy(a)}C${xy(b)} ${xy(c)} ${xy(d)}`).join('')}z`;
}
export const LIGHT_PATH = diamond(LIGHT_RADIUS);

const shape = (
  part: Shape['part'],
  d: string,
  width: number,
  rest: Partial<Shape> = {},
): Shape => ({
  part,
  d,
  width,
  filled: false,
  transform: null,
  opacity: 1,
  ...rest,
});
const lightAt = (part: 'core' | 'light', p: LlPoint, radius: number) =>
  shape(part, LIGHT_PATH, 0, {
    filled: true,
    transform: `translate(${xy(p)}) scale(${Math.round((radius / LIGHT_RADIUS) * 1000) / 1000})`,
  });

/** Rounded quadrilateral: it shrinks by the radius and gets it back as a stroke. */
function face(corner: readonly LlPoint[], radius: number): Shape {
  const area = corner.reduce((sum, p, i) => {
    const q = corner[(i + 1) % 4];
    return sum + p[0] * q[1] - q[0] * p[1];
  }, 0);
  const side = Math.sign(area) * radius;
  const edges = corner.map((p, i) => {
    const u = direction(p, corner[(i + 1) % 4]);
    return [[p[0] - u[1] * side, p[1] + u[0] * side], u] as const;
  });
  const points = edges.map(([q, e], i): LlPoint => {
    const [p, d] = edges[(i + 3) % 4];
    const t = ((q[0] - p[0]) * e[1] - (q[1] - p[1]) * e[0]) / (d[0] * e[1] - d[1] * e[0]);
    return [p[0] + d[0] * t, p[1] + d[1] * t];
  });
  return shape('core', `${polyline(points)}z`, 2 * radius, { filled: true });
}

// ---------------------------------------------------------------- the logos

interface Mark {
  /** From the corner side: the outer L goes first. */
  readonly ink: readonly LlStroke[];
  readonly width: number;
  readonly light: LlPoint;
  readonly radius: number;
}

function nest(x: number, y: number, step: number, top: number, end: number): LlStroke[] {
  return [0, step].map((s) => ({
    points: [
      [x + s, top],
      [x + s, y - s],
      [end, y - s],
    ],
    corner: 6,
  }));
}
const LITLINE: Mark = {
  ink: nest(7.3, 40.7, 10, 4, 44),
  width: THIN,
  light: [32.5, 15.5],
  radius: 9.2,
};
const LITLINE_COMPACT: Mark = {
  ink: nest(6.6, 41.4, 11.4, 3.4, 44.6),
  width: 4.8,
  light: [33.4, 14.6],
  radius: 10.8,
};

/** Point of the isometric hexagon, scaled from the center and moved down. */
const iso = (corner: 'top' | 'right' | 'left' | 'center', scale: number, down = 0): LlPoint => {
  const x = 22 * Math.cos(Math.PI / 6) * scale;
  const place = {
    top: [0, -22 * scale],
    right: [x, -11 * scale],
    left: [-x, -11 * scale],
    center: [0, 0],
  };
  return [24 + place[corner][0], 24 + place[corner][1] + down];
};
/** Stretch of a 30° line at some height, without its round tips. */
const slope = (offset: number, from: number, to: number, width: number): LlStep => {
  const at = (x: number): LlPoint => [x, 24 + offset - (x - 24) * TAN30];
  const u = direction(at(from), at(to));
  return [along(at(from), u, width / 2), along(at(to), u, -width / 2)];
};
const arch = (scale: number, down: number): LlStroke => {
  const left = iso('left', scale, down);
  const right = iso('right', scale, down);
  const floor = 44 - THIN / 2;
  return {
    points: [[right[0], floor], right, iso('top', scale, down), left, [left[0], floor]],
    corner: (5 * scale) / 0.92,
  };
};
const chevron = (down: number): LlStroke => {
  const [a, b, c] = [iso('left', 0.9, down), iso('center', 0.9, down), iso('right', 0.9, down)];
  return { points: [along(a, direction(a, b), 4.6), b, along(c, direction(c, b), 4.6)], corner: 5 };
};
/**
 * Stretch of a circle, in degrees: 0 is the right and they grow clockwise. A corner of 60° is almost a
 * perfect arc, so a circle is just another stroke with corners.
 */
const arc = (center: LlPoint, radius: number, from: number, to: number): LlStroke => {
  const at = (degrees: number, distance: number): LlPoint => {
    const angle = (degrees * Math.PI) / 180;
    return [center[0] + distance * Math.cos(angle), center[1] + distance * Math.sin(angle)];
  };
  const count = Math.round(Math.abs(to - from) / 60);
  const step = (to - from) / count;
  const half = ((step / 2) * Math.PI) / 180;
  const bends = Array.from({ length: count }, (_, i) =>
    at(from + step * (i + 0.5), radius / Math.cos(half)),
  );
  // Loose ends keep a short straight stretch, so it goes outside of the arc.
  const tip = (degrees: number, bend: LlPoint) => lerp(bend, at(degrees, radius), 1 / 0.92);
  return {
    points: [tip(from, bends[0]), ...bends, tip(to, last(bends))],
    corner: radius * Math.abs(Math.tan(half)),
  };
};
const reversed = (stroke: LlStroke): LlStroke => ({
  ...stroke,
  points: [...stroke.points].reverse(),
});

const topFace = [iso('left', 0.9), iso('top', 0.9), iso('right', 0.9), iso('center', 0.9)] as const;
const ridge = [lerp(topFace[0], topFace[3], 0.5), lerp(topFace[1], topFace[2], 0.5)] as const;

const WEST: LlStep = [
  [-8, 29],
  [0, -1],
];
const EAST: LlStep = [
  [58, 27],
  [0, 1],
];
const NORTH_WEST: LlStep = [
  [20, -9],
  [-1, 0],
];
const NORTH: LlStep = [
  [23, -8],
  [1, 0],
];
const WEST_UP: LlStep = [
  [-9, 25],
  [0, -1],
];
const WEST_DOWN: LlStep = [
  [-7, 20],
  [0, 1],
];

const VITRAL: LlAppLogo = {
  name: 'Vitral',
  color: 'var(--ll-vitral)',
  ink: [{ points: slope(-14.6, 5.5, 26.6, THIN) }, { points: slope(14.6, 42.5, 21.4, THIN) }],
  core: slope(0, 4.6, 43.4, SOLID),
  exits: [
    [WEST],
    [
      [
        [26, 58],
        [-1, 0],
      ],
      WEST,
    ],
    [NORTH_WEST, WEST],
  ],
};

/** Center of the record of Surco. */
const HUB: LlPoint = [21.7, 26.3];

/** Logos of the apps that exist today. A new app can bring its own `LlAppLogo`. */
export const LL_APPS = {
  bia: {
    name: 'Bia',
    color: 'var(--ll-bia)',
    ink: [arch(0.92, 0), reversed(arch(0.5, 3))],
    core: [
      [24, 44 - SOLID / 2],
      [24, 27 + SOLID / 2],
    ],
    exits: [
      [EAST],
      [
        [
          [24, -10],
          [1, 0],
        ],
        EAST,
      ],
      [
        [
          [24, 57],
          [1, 0],
        ],
      ],
    ],
  },
  vitral: VITRAL,
  'block-io': {
    name: 'Block IO',
    color: 'var(--ll-block-io)',
    ink: [chevron(17.6), reversed(chevron(7.82))],
    core: [lerp(ridge[0], ridge[1], 0.2), lerp(ridge[0], ridge[1], 0.8)],
    face: topFace,
    exits: [[WEST_DOWN], [NORTH_WEST, WEST_DOWN]],
    via: [
      [
        [2.6, 16.6],
        [0.3, -0.95],
      ],
    ],
  },
  // Two grooves and the needle, which comes down into the inner one.
  surco: {
    name: 'Surco',
    color: 'var(--ll-surco)',
    on: VITRAL,
    ink: [arc(HUB, 18.2, 2, 268), arc(HUB, 9.2, 44, 268)],
    core: [
      [43.2, 5.6],
      [31, 26.8],
    ],
    // Around the record, the way it turns.
    exits: [[], [NORTH], [WEST_UP, NORTH]],
    via: [
      [
        [50.5, 7],
        [0, -1],
      ],
    ],
  },
} as const satisfies Record<string, LlAppLogo>;
export type LlAppName = keyof typeof LL_APPS;

const markOf = (compact: boolean) => (compact ? LITLINE_COMPACT : LITLINE);
/** Ink gets heavier in the compact drawings. */
const weightOf = (compact: boolean) => (compact ? 1.18 : 1);

/** The Litline logo at rest. */
export function litline(compact = false): Shape[] {
  const mark = markOf(compact);
  return [
    ...mark.ink.map((stroke) => shape('ink', strokePath(stroke), mark.width)),
    lightAt('light', mark.light, mark.radius),
  ];
}

/** Half width of a core that later opens into a face. */
const FACE_WIDTH = 4.6;
const FACE_RADIUS = 2.4;

function coreOf(app: LlAppLogo, opened: number, weight: number): Shape {
  const [a, b] = app.core;
  if (!app.face) return shape('core', polyline([a, b]), SOLID * weight);
  if (opened <= 0) return shape('core', polyline([a, b]), FACE_WIDTH * weight);
  const half = (FACE_WIDTH * weight) / 2;
  const u = direction(a, b);
  const side: LlPoint = [-u[1], u[0]];
  const from = along(a, u, -half);
  const to = along(b, u, half);
  const bar = [
    along(from, side, -half),
    along(to, side, -half),
    along(to, side, half),
    along(from, side, half),
  ];
  return face(
    bar.map((p, i) => lerp(p, app.face![i], opened)),
    half + (FACE_RADIUS - half) * opened,
  );
}

/** The logo of an app at rest. */
export function appLogo(app: LlAppLogo, compact = false): Shape[] {
  const weight = weightOf(compact);
  return [
    ...app.ink.map((stroke) => shape('ink', strokePath(stroke), THIN * weight)),
    coreOf(app, 1, weight),
  ];
}

// ---------------------------------------------------------------- from one logo to another

interface Route {
  readonly points: readonly LlPoint[];
  readonly lengths: readonly number[];
  /** Where the head is at first: the end of the core it leaves, or the light. */
  readonly start: number;
  /** Where the tail stops: the start of the core. */
  readonly rest: number;
  /** Stretches of the route that leave ink behind. */
  readonly ink: readonly (readonly [number, number])[];
}

const routes = new WeakMap<LlAppLogo, Map<Mark | LlAppLogo, Route>>();

function routeOf(app: LlAppLogo, origin: Mark | LlAppLogo): Route {
  let known = routes.get(app);
  if (!known) routes.set(app, (known = new Map()));
  let route = known.get(origin);
  if (!route) known.set(origin, (route = findRoute(app, origin)));
  return route;
}

/** Lines the route can start with: any direction out of the light, or both ends of a core. */
function startsOf(origin: Mark | LlAppLogo): LlPoint[][] {
  if ('core' in origin) return [[...origin.core], [...origin.core].reverse()];
  return Array.from({ length: 12 }, (_, i) => {
    const angle = (i * Math.PI) / 6;
    return [along(origin.light, [Math.cos(angle), Math.sin(angle)], -0.02), origin.light];
  });
}

function findRoute(app: LlAppLogo, origin: Mark | LlAppLogo): Route {
  const [first, second] = app.ink.map(flatten);
  let best: { start: LlPoint[]; points: LlPoint[]; cost: number } | undefined;
  for (const start of startsOf(origin)) {
    for (const exit of app.exits) {
      const points = [start[0], ...linkThrough(exit, start, first)];
      const total = cost(points);
      if (!best || total < best.cost) best = { start, points, cost: total };
    }
  }
  const parts = [
    best!.points,
    first,
    link(first, second),
    second,
    linkThrough(app.via ?? [], second, app.core),
    app.core,
  ];
  const points: LlPoint[] = [];
  const starts = parts.map((part) => {
    const start = Math.max(0, points.length - 1);
    points.push(...part.slice(points.length ? 1 : 0));
    return start;
  });
  const lengths = measure(points);
  return {
    points,
    lengths,
    start: 'core' in origin ? distance(best!.start[0], best!.start[1]) : 0,
    rest: last(lengths) - distance(app.core[0], app.core[1]),
    ink: [1, 3].map((i) => [lengths[starts[i]], lengths[starts[i + 1]]] as const),
  };
}

const clamp = (x: number) => Math.max(0, Math.min(1, x));
const sine = (x: number) => 0.5 - Math.cos(Math.PI * clamp(x)) / 2;
const smooth = (x: number) => {
  const t = clamp(x);
  return t * t * t * (t * (6 * t - 15) + 10);
};
const flow = (x: number) => (sine(x) + smooth(x)) / 2;

/** Strokes that fold back into their tips. */
const folding = (strokes: readonly LlStroke[], width: number, gone: number): Shape[] =>
  strokes.flatMap((stroke) => {
    const line = flatten(stroke);
    const lengths = measure(line);
    const left = last(lengths) * (1 - gone);
    return left < 1
      ? []
      : [shape('ink', polyline(slice(line, lengths, 0, left)), width * Math.min(1, left / width))];
  });

/** The line on its way and the ink it has left behind. Without `line`, it has arrived. */
function travel(app: LlAppLogo, route: Route, t: number, weight: number) {
  const { points, lengths, start, rest, ink } = route;
  const run = clamp(t / (app.face ? LANDING : 0.96));
  const head = start + (last(lengths) - start) * flow(run / 0.9);
  const tail = rest * flow((run - 0.13) / 0.87);
  const shapes = ink
    .filter(([from]) => tail > from)
    .map(([from, to]) =>
      shape('ink', polyline(slice(points, lengths, from, Math.min(tail, to))), THIN * weight),
    );
  if (run >= 1) {
    shapes.push(coreOf(app, smooth((t - LANDING) / (1 - LANDING)), weight));
    return { shapes, run, line: null };
  }
  return { shapes, run, line: slice(points, lengths, tail, Math.max(head, tail + 0.01)) };
}

const lineWidth = (app: LlAppLogo) => (app.face ? FACE_WIDTH : SOLID);

/**
 * A moment of the change from Litline (0) to an app (1). The color of the app grows inside the
 * light, escapes as a line and draws the logo, leaving ink behind. Backwards it is the way home.
 */
export function transition(app: LlAppLogo, t: number, compact = false): Shape[] {
  if (t <= 0) return litline(compact);
  if (t >= 1) return appLogo(app, compact);

  const mark = markOf(compact);
  const weight = weightOf(compact);
  const { shapes: drawn, run, line } = travel(app, routeOf(app, mark), t, weight);
  const shapes = [...folding(mark.ink, mark.width, smooth((t - 0.05) / 0.32)), ...drawn];
  if (!line) return shapes;

  const end = lineWidth(app) * weight;
  shapes.push(shape('core', polyline(line), mark.width + (end - mark.width) * smooth(run)));
  const pulse = 1 + 0.2 * Math.sin(Math.PI * clamp(t / 0.16));
  const radius = mark.radius * pulse * (1 - smooth((t - 0.14) / 0.5));
  const filled = sine((t - 0.01) / 0.13);
  if (filled < 1) shapes.push(lightAt('light', last(line), radius));
  if (radius * filled > 0.05) shapes.push(lightAt('core', last(line), radius * filled));
  return shapes;
}

/** Part of a handover that a face needs to close into a line. */
const CLOSING = 0.15;

/**
 * A moment of the change from an app (0) to another one built on it (1). The lit line of the first
 * lets go and draws the second, so the light never goes back to Litline.
 */
export function handover(from: LlAppLogo, app: LlAppLogo, t: number, compact = false): Shape[] {
  if (t <= 0) return appLogo(from, compact);
  if (t >= 1) return appLogo(app, compact);

  const weight = weightOf(compact);
  const width = THIN * weight;
  const closing = from.face ? CLOSING : 0;
  if (t < closing) {
    return [...folding(from.ink, width, 0), coreOf(from, 1 - smooth(t / closing), weight)];
  }
  const moved = (t - closing) / (1 - closing);
  const { shapes: drawn, run, line } = travel(app, routeOf(app, from), moved, weight);
  const shapes = [...folding(from.ink, width, smooth((moved - 0.05) / 0.32)), ...drawn];
  if (!line) return shapes;

  const [start, end] = [lineWidth(from) * weight, lineWidth(app) * weight];
  shapes.push(shape('core', polyline(line), start + (end - start) * smooth(run)));
  return shapes;
}

// ---------------------------------------------------------------- the light

/** The six brand colors, neighbors in the color wheel so that they blend cleanly. */
export const LIGHT_COLORS = {
  light: ['#12a066', '#1787c4', '#d94c97', '#e0392d', '#e8641b', '#d49500'],
  dark: ['#3fd996', '#46bdf5', '#f277b6', '#ff5a4d', '#ff8a3d', '#ffc533'],
} as const;

/**
 * Waves of color around the corner that the two L share, in units of `LIGHT_PATH`. At rest the
 * light holds green up to its near corner and yellow up to the far ones. Yellow only goes back to
 * green outside of it, so the repetition is seen just while it moves.
 */
export const LIGHT_WAVE = { cx: -5.4, cy: 5.4, start: 3.35, length: 10.42 } as const;
const HOLD = { first: 0.49, color: 1.588, last: 0.4 };

/** Radii of the gradient. Each unit of `phase` moves the waves outwards by one full turn of color. */
export const waveRadii = (phase: number) => {
  const inner = LIGHT_WAVE.start + LIGHT_WAVE.length * (phase - Math.floor(phase));
  return { inner, outer: inner + LIGHT_WAVE.length };
};

/** Litline while something loads: a wave crosses the outer L, the inner one and then the light. */
export function loading(phase: number, amount: number, compact = false): Shape[] {
  return litline(compact).map((item, i) =>
    item.part === 'ink'
      ? { ...item, opacity: 1 - amount * 0.32 * (1 + Math.cos(2 * Math.PI * (phase - i * 0.18))) }
      : item,
  );
}

type Rgb = readonly [number, number, number];
const toLab = (hex: string): Rgb => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
};
const toHex = ([L, a, b]: Rgb): string => {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const channels = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
  const hex = channels.map((v) => {
    const c = clamp(v);
    const byte = Math.round(
      255 * clamp(c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055),
    );
    return byte.toString(16).padStart(2, '0');
  });
  return `#${hex.join('')}`;
};

/** Closed ramp of the six colors, blended in OKLab so that no gray shows up in between. */
export function lightStops(colors: readonly string[], perColor = 6) {
  const stops = [{ offset: 0, color: colors[0] }];
  let radius = HOLD.first;
  colors.forEach((color, i) => {
    if (i === colors.length - 1) {
      stops.push({ offset: radius / LIGHT_WAVE.length, color });
      radius += HOLD.last;
    }
    const a = toLab(color);
    const b = toLab(colors[(i + 1) % colors.length]);
    for (let step = 0; step < perColor; step++) {
      const k = step / perColor;
      const e = k * k * (3 - 2 * k);
      stops.push({
        offset: (radius + k * HOLD.color) / LIGHT_WAVE.length,
        color: toHex([0, 1, 2].map((c) => a[c] + (b[c] - a[c]) * e) as unknown as Rgb),
      });
    }
    radius += HOLD.color;
  });
  stops.push({ offset: 1, color: colors[0] });
  return stops.map(({ offset, color }) => ({ offset: Math.round(offset * 1000) / 1000, color }));
}
