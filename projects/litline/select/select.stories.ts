import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { moduleMetadata } from '@storybook/angular-vite';
import { LlOptgroup, LlOption } from '@litline/design/core';
import { LL_FORM_FIELD_DIRECTIVES } from '@litline/design/form-field';
import { LlSelect } from '@litline/design/select';
import preview from '../.storybook/preview';

const meta = preview.meta({
  title: 'Components/Select',
  component: LlSelect,
  subcomponents: { LlOption, LlOptgroup },
  decorators: [
    moduleMetadata({
      imports: [ReactiveFormsModule, LlSelect, LlOption, LlOptgroup, ...LL_FORM_FIELD_DIRECTIVES],
    }),
  ],
  parameters: {
    docs: {
      description: {
        component:
          'Listbox popup with keyboard navigation and typeahead. Single or `multiple`, groups with `ll-optgroup`, ' +
          'works inside or outside a form field. `ll-option` and `ll-optgroup` come from `@litline/design/core`.',
      },
    },
  },
});

export const Single = meta.story({
  render: () => ({
    props: { region: new FormControl('tyo') },
    template: `
      <ll-form-field style="max-width: 360px">
        <ll-label>Region</ll-label>
        <ll-select [formControl]="region">
          <ll-optgroup label="Japan">
            <ll-option value="tyo">Tokyo</ll-option>
            <ll-option value="osa">Osaka</ll-option>
            <ll-option value="kyo">Kyoto</ll-option>
          </ll-optgroup>
          <ll-optgroup label="Europe">
            <ll-option value="fra">Frankfurt · NODE-FRA-01</ll-option>
            <ll-option value="mad" disabled>Madrid · maintenance</ll-option>
          </ll-optgroup>
        </ll-select>
      </ll-form-field>
      <p class="ll-code-sm">value: {{ region.value }}</p>`,
  }),
});

export const Multiple = meta.story({
  render: () => ({
    props: { scopes: new FormControl(['openid', 'email']) },
    template: `
      <ll-form-field style="max-width: 360px">
        <ll-label>Permissions</ll-label>
        <ll-select multiple [formControl]="scopes" placeholder="Choose scopes">
          @for (s of ['openid', 'email', 'profile', 'offline_access', 'admin']; track s) {
            <ll-option [value]="s">{{ s }}</ll-option>
          }
        </ll-select>
      </ll-form-field>
      <p class="ll-code-sm">value: {{ scopes.value }}</p>`,
  }),
});

export const Standalone = meta.story({
  render: () => ({
    template: `
      <ll-select aria-label="Page size" value="25" style="width: 120px">
        <ll-option value="10">10</ll-option>
        <ll-option value="25">25</ll-option>
        <ll-option value="50">50</ll-option>
      </ll-select>`,
  }),
});
