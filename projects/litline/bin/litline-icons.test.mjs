import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';

import { iconNames } from './icon-names.mjs';
import { iconsIn, unknownIn } from './used-icons.mjs';

const font = new URL('../fonts/material-symbols-rounded-200-500-fallback.woff2', import.meta.url);
const names = iconNames(readFileSync(font));

describe('iconNames', () => {
  it('should read the ones of the font', () => {
    assert.ok(names.size > 4000);
    for (const name of ['close', 'expand_more', '10k', 'picture_as_pdf'])
      assert.ok(names.has(name));
    for (const name of names) assert.match(name, /^[a-z0-9_]+$/);
  });
});

describe('iconsIn', () => {
  const found = (code) => [...iconsIn(code, names)].sort();

  it('should find them wherever their name comes from', () => {
    assert.deepEqual(found('<ll-icon [size]="18">\n  close\n</ll-icon>'), ['close']);
    assert.deepEqual(found(`<ll-icon>{{ open() ? 'expand_less' : 'expand_more' }}</ll-icon>`), [
      'expand_less',
      'expand_more',
    ]);
    assert.deepEqual(found('<ll-alert icon="wifi_off">'), ['wifi_off']);
    assert.deepEqual(found(`if (type === 'video') return 'movie';`), ['movie']);
    assert.deepEqual(found(`const LOOKS = { pdf: "picture_as_pdf" };`), ['picture_as_pdf']);
  });

  it('should not take words of a text, nor what is not of any icon', () => {
    assert.deepEqual(found('<p>home</p> // close it'), []);
    assert.deepEqual(found(`'not_an_icon' + 'close the door'`), []);
    assert.deepEqual(unknownIn('<ll-icon>clsoe</ll-icon><ll-icon>close</ll-icon>', names), [
      'clsoe',
    ]);
  });
});
