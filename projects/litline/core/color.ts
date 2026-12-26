/**
 * Meaning of a color in a component. `app` is the color of the app on screen, `info` blue,
 * `success` green, `warning` yellow, `error` red, and `neutral` has no color.
 */
export type LlColor = 'app' | 'info' | 'success' | 'warning' | 'error' | 'neutral';

/** CSS class that maps a color onto the `--ll-c-*` variables consumed by components. */
export function llColorClass(color: LlColor | null | undefined): string {
  return color ? `ll-color-${color}` : '';
}

/** Colors for content that people classify, such as tags and folders. The six of the brand and a gray. */
export const LL_HUES = ['green', 'blue', 'orange', 'pink', 'yellow', 'red', 'gray'] as const;

export type LlHue = (typeof LL_HUES)[number];

/** CSS class that sets `--ll-h` to a hue. */
export function llHueClass(hue: LlHue | null | undefined): string {
  return hue ? `ll-hue-${hue}` : '';
}

/** Always the same hue for the same text. Handy as the default color of a new tag. */
export function llHueOf(text: string): LlHue {
  let hash = 2166136261;
  for (const char of text) hash = Math.imul(hash ^ char.codePointAt(0)!, 16777619);
  // `gray` is left out: it reads as "no color".
  return LL_HUES[(hash >>> 0) % (LL_HUES.length - 1)];
}
