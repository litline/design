import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { moduleMetadata } from '@storybook/angular-vite';
import {
  LL_DATEPICKER,
  LlCalendar,
  LlDatepicker,
  LlDatepickerInput,
  LlDatepickerToggle,
} from '@litline/design/datepicker';
import { LL_FORM_FIELD_DIRECTIVES } from '@litline/design/form-field';
import { LlInput } from '@litline/design/input';
import preview from '../.storybook/preview';

const today = new Date();
const inDays = (days: number) =>
  new Date(today.getFullYear(), today.getMonth(), today.getDate() + days);

const meta = preview.meta({
  title: 'Components/Datepicker',
  component: LlDatepicker,
  subcomponents: { LlDatepickerInput, LlDatepickerToggle, LlCalendar },
  decorators: [
    moduleMetadata({
      imports: [
        ReactiveFormsModule,
        ...LL_DATEPICKER,
        LlCalendar,
        LlInput,
        ...LL_FORM_FIELD_DIRECTIVES,
      ],
    }),
  ],
  parameters: {
    docs: {
      description: {
        component:
          'Text input plus popup calendar (month, year and multi-year views, full keyboard support). ' +
          'Dates go through `LlDateAdapter`: the default uses native `Date` and `Intl`; provide your own ' +
          'for other date libraries. Validation errors: `llDatepickerParse`, `llDatepickerMin`, ' +
          '`llDatepickerMax`, `llDatepickerFilter`. Import from `@litline/design/datepicker`.',
      },
    },
  },
});

export const InFormField = meta.story({
  name: 'In a form field',
  render: () => ({
    props: {
      expires: new FormControl<Date | null>(inDays(30)),
      min: today,
      max: inDays(365),
      weekdays: (d: Date) => d.getDay() !== 0 && d.getDay() !== 6,
    },
    template: `
      <ll-form-field style="max-width: 360px">
        <ll-label>Expires on</ll-label>
        <input llInput [llDatepickerInput]="picker" [formControl]="expires" [min]="min" [max]="max"
          [llDatepickerFilter]="weekdays" />
        <ll-datepicker-toggle llSuffix [for]="picker" />
        <ll-datepicker #picker />
        <ll-hint>Weekdays within the next year.</ll-hint>
        @if (expires.hasError('llDatepickerParse')) { <ll-error>Not a date.</ll-error> }
        @else if (expires.hasError('llDatepickerMin')) { <ll-error>Must be in the future.</ll-error> }
        @else if (expires.hasError('llDatepickerFilter')) { <ll-error>Pick a weekday.</ll-error> }
        @else { <ll-error>Out of range.</ll-error> }
      </ll-form-field>
      <p class="ll-code-sm">value: {{ expires.value?.toDateString() ?? 'null' }}</p>`,
  }),
});

export const OutlinedToggle = meta.story({
  name: 'Outlined toggle',
  render: () => ({
    template: `
      <ll-form-field style="max-width: 360px">
        <ll-label>From</ll-label>
        <input llInput [llDatepickerInput]="picker" placeholder="Pick a date" />
        <ll-datepicker-toggle llFieldAction appearance="outlined" [for]="picker" />
        <ll-datepicker #picker startView="multi-year" />
      </ll-form-field>`,
  }),
});

export const InlineCalendar = meta.story({
  name: 'Inline calendar',
  render: () => ({
    props: { selected: today },
    template: `
      <div style="display: inline-block; border: 1px solid var(--ll-rule); border-radius: var(--ll-radius); background: var(--ll-raised)">
        <ll-calendar [(selected)]="selected" />
      </div>
      <p class="ll-code-sm">selected: {{ selected?.toDateString() }}</p>`,
  }),
});
