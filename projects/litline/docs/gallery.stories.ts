import { ChangeDetectionStrategy, Component, input, ViewEncapsulation } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { LlAlert } from '@litline/design/alert';
import { LlBadge, LlBadgeDirective, LlSpark } from '@litline/design/badge';
import { LL_BOTTOM_NAV } from '@litline/design/bottom-nav';
import { LlButton, LlIconButton } from '@litline/design/button';
import { LL_BUTTON_TOGGLE } from '@litline/design/button-toggle';
import { LL_CARD } from '@litline/design/card';
import { LlCheckbox } from '@litline/design/checkbox';
import { LL_CHIPS } from '@litline/design/chips';
import { LlCopyButton } from '@litline/design/clipboard';
import { LlOption } from '@litline/design/core';
import { LL_COVER } from '@litline/design/cover';
import { LlCalendar } from '@litline/design/datepicker';
import { LlDivider } from '@litline/design/divider';
import { LlDropzone } from '@litline/design/dropzone';
import { LL_EXPANSION } from '@litline/design/expansion';
import { LlRule } from '@litline/design/folder';
import { LL_FORM_FIELD_DIRECTIVES } from '@litline/design/form-field';
import { LL_GLYPHS, LlGlyph, LlGlyphName } from '@litline/design/glyph';
import { LlGroove } from '@litline/design/groove';
import { LlIcon } from '@litline/design/icon';
import { LlInput, LlPasswordToggle } from '@litline/design/input';
import { LL_LIST } from '@litline/design/list';
import { LL_MENU } from '@litline/design/menu';
import { LlLogo } from '@litline/design/logo';
import { LlMeter } from '@litline/design/meter';
import { LlOtpInput } from '@litline/design/otp-input';
import { LlPaginator } from '@litline/design/paginator';
import { LlParts } from '@litline/design/parts';
import { LL_PLAYER } from '@litline/design/player';
import { LlProgressBar } from '@litline/design/progress-bar';
import { LlProgressSpinner } from '@litline/design/progress-spinner';
import { LL_RADIO } from '@litline/design/radio';
import { LlSelect } from '@litline/design/select';
import { LL_SHELF } from '@litline/design/shelf';
import { LL_SIDENAV } from '@litline/design/sidenav';
import { LlSlideToggle } from '@litline/design/slide-toggle';
import { LlSlider } from '@litline/design/slider';
import { LL_STEPPER } from '@litline/design/stepper';
import { LL_TABLE } from '@litline/design/table';
import { LL_TABS } from '@litline/design/tabs';
import { LlTag, LlTagSet } from '@litline/design/tag';
import { LL_TOOLBAR } from '@litline/design/toolbar';
import { LL_TRACKS } from '@litline/design/tracks';
import { LL_TREE } from '@litline/design/tree';
import { LL_VIEWER } from '@litline/design/viewer';
import preview from '../.storybook/preview';
import { ALBUMS } from './songs';

/** One component of the gallery: a live, inert preview that links to its docs page. */
@Component({
  selector: 'gallery-item',
  imports: [...LL_CARD],
  template: `
    <ll-card interactive class="gallery-item">
      <div class="gallery-item__preview" inert><ng-content /></div>
      <ll-card-content>
        <h3 llCardTitle>
          <a
            [href]="'./?path=/' + (path() || 'docs/components-' + page() + '--docs')"
            target="_top"
            >{{ name() }}</a
          >
        </h3>
        <p llCardSubtitle>{{ text() }}</p>
      </ll-card-content>
    </ll-card>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class GalleryItem {
  readonly name = input.required<string>();
  readonly text = input.required<string>();
  /** Docs page, as in `components-{page}--docs`. */
  readonly page = input('');
  /** Full Storybook path, to link to a single story instead. */
  readonly path = input('');
}

/** Tooltips only exist while hovering, so the gallery renders the panel itself. */
@Component({
  selector: 'gallery-tooltip',
  template: `<div class="ll-tooltip">Copy to clipboard</div>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
  // Pulls in the tooltip styles.
  styleUrl: '../tooltip/tooltip.scss',
  encapsulation: ViewEncapsulation.None,
})
class GalleryTooltip {}

interface TreeItem {
  name: string;
  icon: string;
  level: number;
}

@Component({
  selector: 'component-gallery',
  imports: [
    LlLogo,
    ...LL_VIEWER,
    ReactiveFormsModule,
    GalleryItem,
    GalleryTooltip,
    LlAlert,
    LlBadge,
    LlBadgeDirective,
    LlSpark,
    LlButton,
    LlIconButton,
    ...LL_BUTTON_TOGGLE,
    ...LL_CARD,
    LlCheckbox,
    ...LL_CHIPS,
    LlCopyButton,
    LlOption,
    LlCalendar,
    LlDivider,
    ...LL_EXPANSION,
    ...LL_FORM_FIELD_DIRECTIVES,
    LlIcon,
    LlInput,
    LlPasswordToggle,
    ...LL_LIST,
    ...LL_MENU,
    LlMeter,
    LlOtpInput,
    LlPaginator,
    LlProgressBar,
    LlProgressSpinner,
    ...LL_RADIO,
    LlSelect,
    ...LL_SIDENAV,
    LlSlideToggle,
    LlSlider,
    ...LL_STEPPER,
    ...LL_TABLE,
    ...LL_TABS,
    ...LL_TOOLBAR,
    ...LL_TREE,
    LlDropzone,
    LlParts,
    LlRule,
    LlTag,
    LlTagSet,
    ...LL_BOTTOM_NAV,
    ...LL_COVER,
    LlGlyph,
    LlGroove,
    ...LL_PLAYER,
    ...LL_SHELF,
    ...LL_TRACKS,
  ],
  templateUrl: './gallery.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class ComponentGallery {
  readonly cover = ALBUMS[0].cover;
  readonly glyphs = Object.keys(LL_GLYPHS).slice(0, 5) as LlGlyphName[];
  readonly done = Array.from({ length: 74 }, (_, i) => i).filter((i) => i < 50 || i % 3);
  readonly active = [51, 57, 63, 76, 78];
  readonly date = new Date(2026, 5, 21);
  readonly code = new FormControl('2026');
  readonly rows = [
    { id: 'ses_9f42', device: 'Tokyo' },
    { id: 'ses_8c19', device: 'Osaka' },
  ];
  readonly tree: TreeItem[] = [
    { name: 'Travel', icon: 'folder_open', level: 0 },
    { name: 'Japan 2026', icon: 'folder', level: 1 },
    { name: 'Portugal', icon: 'folder', level: 1 },
  ];
  readonly level = (item: TreeItem) => item.level;
}

const meta = preview.meta({
  title: 'Gallery',
  tags: ['!autodocs'],
  parameters: { layout: 'fullscreen', controls: { disable: true } },
});

export const Components = meta.story({
  render: () => ({
    moduleMetadata: { imports: [ComponentGallery] },
    template: '<component-gallery />',
  }),
});
