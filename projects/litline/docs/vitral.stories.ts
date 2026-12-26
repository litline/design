import { ChangeDetectionStrategy, Component, signal, ViewEncapsulation } from '@angular/core';
import { LlAlert } from '@litline/design/alert';
import { LlButton, LlIconButton } from '@litline/design/button';
import { LL_CARD } from '@litline/design/card';
import { LlCheckbox } from '@litline/design/checkbox';
import { LlHue } from '@litline/design/core';
import { LlDivider } from '@litline/design/divider';
import { LlDropTarget } from '@litline/design/dropzone';
import { LlFolder } from '@litline/design/folder';
import { LL_FORM_FIELD_DIRECTIVES } from '@litline/design/form-field';
import { LlIcon } from '@litline/design/icon';
import { LlInput } from '@litline/design/input';
import { LlLogo } from '@litline/design/logo';
import { LL_MENU } from '@litline/design/menu';
import { LlParts } from '@litline/design/parts';
import { LlSlideToggle } from '@litline/design/slide-toggle';
import { LL_TABLE } from '@litline/design/table';
import { LlTag, LlTagSet } from '@litline/design/tag';
import { LL_TOOLBAR } from '@litline/design/toolbar';
import { LL_VIEWER } from '@litline/design/viewer';
import preview from '../.storybook/preview';

interface Tag {
  name: string;
  hue: LlHue;
}

interface Folder {
  name: string;
  count: number;
  rule: string;
  all: LlHue[][];
  none: LlHue[];
}

const tag = (name: string, hue: LlHue): Tag => ({ name, hue });

@Component({
  selector: 'vitral-home',
  imports: [
    LlAlert,
    LlButton,
    LlIconButton,
    ...LL_CARD,
    LlCheckbox,
    LlDivider,
    LlDropTarget,
    LlFolder,
    ...LL_FORM_FIELD_DIRECTIVES,
    LlIcon,
    LlInput,
    ...LL_MENU,
    LlParts,
    LlSlideToggle,
    ...LL_TABLE,
    LlTag,
    LlTagSet,
    ...LL_TOOLBAR,
    LlLogo,
    ...LL_VIEWER,
  ],
  templateUrl: './vitral.html',
  styleUrl: './vitral.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class VitralHome {
  readonly count = signal(14);
  readonly picked = signal<ReadonlySet<string>>(new Set(['photo', '2026']));
  readonly columns = ['name', 'tags', 'size'];

  readonly tags = [
    tag('photo', 'blue'),
    tag('travel', 'blue'),
    tag('japan', 'red'),
    tag('2026', 'yellow'),
    tag('2025', 'orange'),
    tag('invoice', 'green'),
    tag('home', 'yellow'),
    tag('music', 'pink'),
    tag('wedding', 'pink'),
    tag('work', 'gray'),
  ];
  readonly folders: Folder[] = [
    { name: 'Travel', count: 1284, rule: 'photo and travel', all: [['blue'], ['blue']], none: [] },
    {
      name: 'Japan 2026',
      count: 412,
      rule: 'Travel, japan and 2026',
      all: [['blue'], ['red'], ['yellow']],
      none: [],
    },
    {
      name: 'Invoices',
      count: 96,
      rule: 'invoice, 2025 or 2026, not work',
      all: [['green'], ['orange', 'yellow']],
      none: ['gray'],
    },
    { name: 'Concerts', count: 58, rule: 'music and live', all: [['pink'], ['pink']], none: [] },
    {
      name: 'Wedding',
      count: 930,
      rule: 'wedding, photo or music, not private',
      all: [['pink'], ['blue', 'pink'], ['yellow']],
      none: ['gray'],
    },
    { name: 'Library', count: 203, rule: 'book', all: [['orange']], none: [] },
  ];
  readonly files = [
    { icon: 'image', name: 'DSC_0481.arw', tags: [this.tags[0], this.tags[3]], size: '48.2 MB' },
    { icon: 'picture_as_pdf', name: 'Rental agreement.pdf', tags: [this.tags[6]], size: '1.1 MB' },
    {
      icon: 'music_note',
      name: 'Rehearsal 3, small room.flac',
      tags: [this.tags[7]],
      size: '212 MB',
    },
    { icon: 'folder_zip', name: 'laptop-backup.tar.zst', tags: [] as Tag[], size: '18.4 GB' },
  ];

  // Parts arrive out of order: solid at first, with gaps towards the front.
  readonly done = Array.from({ length: 320 }, (_, i) => i).filter(
    (i) => i < 170 || (i < 232 && (i * 7) % 11 < 7),
  );
  readonly active = Array.from({ length: 320 }, (_, i) => i).filter(
    (i) => i > 196 && i < 240 && (i * 7) % 11 >= 9,
  );

  pick(name: string): void {
    const next = new Set(this.picked());
    if (!next.delete(name)) next.add(name);
    this.picked.set(next);
  }
}

const meta = preview.meta({
  title: 'Pages/Vitral',
  tags: ['!autodocs'],
  parameters: { layout: 'fullscreen', controls: { disable: true } },
});

export const Home = meta.story({
  render: () => ({ moduleMetadata: { imports: [VitralHome] }, template: '<vitral-home />' }),
});
