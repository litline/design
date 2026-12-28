/**
 * Drawing for what has no cover: a corner of a record, with its grooves cut in places that come from
 * the name. The same name always gives the same drawing. On a 100 × 100 grid.
 */
export function coverGrooves(name: string): string[] {
  let state = 2166136261;
  for (const char of name) state = Math.imul(state ^ char.codePointAt(0)!, 16777619);
  const random = () => {
    state = Math.imul(state ^ (state >>> 15), 2246822507);
    state = Math.imul(state ^ (state >>> 13), 3266489909);
    return ((state ^= state >>> 16) >>> 0) / 4294967296;
  };
  const pick = (values: readonly number[]) => values[Math.floor(random() * values.length)];
  const [x, y] = [pick([18, 34, 50, 66, 82]), pick([18, 34, 50, 66, 82])];
  const n = (value: number) => Math.round(value * 100) / 100;

  return Array.from({ length: 11 }, (_, i) => {
    const radius = 9 + i * 8.5;
    const at = (angle: number) =>
      `${n(x + radius * Math.cos(angle))} ${n(y + radius * Math.sin(angle))}`;
    const start = random() * 2 * Math.PI;
    // Between a third of a turn and almost a whole one.
    const turn = (0.35 + random() * 0.55) * 2 * Math.PI;
    return `M${at(start)}A${radius} ${radius} 0 ${turn > Math.PI ? 1 : 0} 1 ${at(start + turn)}`;
  });
}
