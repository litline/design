import { llTime } from './time';

describe('llTime', () => {
  it.each([
    [0, '0:00'],
    [7.9, '0:07'],
    [187, '3:07'],
    [3599.99, '59:59'],
    [3765, '1:02:45'],
  ])('writes %s seconds as %s', (seconds, text) => expect(llTime(seconds)).toBe(text));

  // An `<audio>` says NaN before it knows, and Infinity when it never will.
  it.each([NaN, Infinity, -1, null, undefined])('has no time for %s', (seconds) =>
    expect(llTime(seconds)).toBe('–:––'),
  );
});
