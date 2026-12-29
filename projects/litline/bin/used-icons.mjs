/**
 * Icons that some code can ask for. A name can come from a function, a constant or an input, so any text between quotes
 * that is the name of an icon counts: a few more weigh nothing, and one less is seen as a word on the screen
 *
 * @param {string} code
 * @param {Set<string>} names all the ones that there are
 */
export function iconsIn(code, names) {
  const words = [
    ...[...code.matchAll(/(['"`])([a-z0-9][a-z0-9_]*)(?=\1)/g)].map(([, , word]) => word),
    ...writtenIn(code),
  ];
  return new Set(words.filter((word) => names.has(word)));
}

/** What is written inside of `<ll-icon>` and is not of any icon */
export const unknownIn = (code, names) => writtenIn(code).filter((word) => !names.has(word));

const writtenIn = (code) =>
  [...code.matchAll(/<ll-icon\b[^>]*>\s*([a-z0-9][a-z0-9_]*)\s*</g)].map(([, word]) => word);
