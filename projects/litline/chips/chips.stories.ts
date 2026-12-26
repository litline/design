import { moduleMetadata } from '@storybook/angular-vite';
import {
  LL_CHIPS,
  LlChipInputEvent,
  LlChip,
  LlChipSet,
  LlChipGrid,
  LlChipInput,
} from '@litline/design/chips';
import { LL_FORM_FIELD_DIRECTIVES } from '@litline/design/form-field';
import { LlIcon } from '@litline/design/icon';
import preview from '../.storybook/preview';

const meta = preview.meta({
  title: 'Components/Chips',
  component: LlChip,
  subcomponents: { LlChipSet, LlChipGrid, LlChipInput },
  decorators: [moduleMetadata({ imports: [...LL_CHIPS, ...LL_FORM_FIELD_DIRECTIVES, LlIcon] })],
  parameters: {
    docs: {
      description: {
        component:
          'Small pieces for filters and entered values. `ll-chip-grid` + `[llChipInputFor]` is a form-field ' +
          'control for lists of values. Import `LL_CHIPS` from `@litline/design/chips`.',
      },
    },
  },
});

export const ChipSet = meta.story({
  name: 'Chip set',
  render: () => ({
    template: `
      <ll-chip-set aria-label="Factors">
        <ll-chip>Password</ll-chip>
        <ll-chip color="info"><ll-icon>passkey</ll-icon> Passkey</ll-chip>
        <ll-chip color="app">TOTP</ll-chip>
        <ll-chip color="warning">Expiring</ll-chip>
        <ll-chip disabled>SMS</ll-chip>
      </ll-chip-set>`,
  }),
});

export const InputGrid = meta.story({
  name: 'Chip input',
  render: () => ({
    props: {
      origins: ['https://example.com', 'https://photos.example.com'],
      add(event: LlChipInputEvent) {
        this['origins'] = [...this['origins'], event.value];
        event.clear();
      },
      remove(origin: string) {
        this['origins'] = this['origins'].filter((o: string) => o !== origin);
      },
    } as Record<string, any>,
    template: `
      <ll-form-field style="max-width: 520px">
        <ll-label>Allowed origins</ll-label>
        <ll-chip-grid #grid>
          @for (o of origins; track o) {
            <ll-chip removable (removed)="remove(o)">{{ o }}</ll-chip>
          }
          <input [llChipInputFor]="grid" (chipTokenEnd)="add($event)" placeholder="Add origin…" />
        </ll-chip-grid>
        <ll-hint>Press Enter or comma to add. Backspace selects the last chip.</ll-hint>
      </ll-form-field>`,
  }),
});
