/** Geometry of `ll-groove`, on a 100 × 100 grid centered on 50 50. */
export const OUTER = 47;
export const INNER = 25;
export const TURNS = 9;
/** Where the needle touches the record, in degrees: 0 is the right and they grow clockwise. */
export const NEEDLE = -32;
/** The other end of the needle, outside of the record. */
export const PIVOT = [95, 4] as const;

const radius = (part: number) => OUTER - (OUTER - INNER) * part;

/** The groove, from the edge to the label. It runs against the clock, because the record turns with it. */
export function spiral(): string {
  const steps = TURNS * 24;
  const at = (step: number, out = 1) => {
    const part = step / steps;
    const angle = ((NEEDLE - part * TURNS * 360) * Math.PI) / 180;
    return [Math.cos(angle), Math.sin(angle)]
      .map((v) => (50 + radius(part) * out * v).toFixed(3))
      .join(' ');
  };
  // Curves and not straight pieces, whose corners show on a big record. The point that bends each
  // one is where the tangents of its two ends meet.
  const out = 1 / Math.cos((TURNS * Math.PI) / steps);
  return Array.from({ length: steps }, (_, i) => `Q${at(i + 0.5, out)} ${at(i + 1)}`).reduce(
    (path, curve) => path + curve,
    `M${at(0)}`,
  );
}

/**
 * How much of the line has gone by when the record has turned some part of its turns. A turn near the
 * edge is longer than one near the label, and both last the same.
 */
export const lengthAt = (part: number) =>
  (OUTER * part - ((OUTER - INNER) * part * part) / 2) / ((OUTER + INNER) / 2);

/** Where the needle is at that moment. */
export function tipAt(part: number): readonly [number, number] {
  const angle = (NEEDLE * Math.PI) / 180;
  return [50 + radius(part) * Math.cos(angle), 50 + radius(part) * Math.sin(angle)];
}
