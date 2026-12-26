import { Component, computed, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { LlAutocomplete, LlAutocompleteTrigger } from '@litline/design/autocomplete';
import { LlOption } from '@litline/design/core';
import { LL_FORM_FIELD_DIRECTIVES } from '@litline/design/form-field';
import { LlIcon } from '@litline/design/icon';
import { LlInput } from '@litline/design/input';
import preview from '../.storybook/preview';

interface Node {
  id: string;
  name: string;
}

const NODES: Node[] = [
  { id: 'tyo', name: 'Tokyo' },
  { id: 'osa', name: 'Osaka' },
  { id: 'kyo', name: 'Kyoto' },
  { id: 'fra', name: 'Frankfurt' },
  { id: 'mad', name: 'Madrid' },
  { id: 'sfo', name: 'San Francisco' },
];

@Component({
  selector: 'll-autocomplete-demo',
  imports: [
    ReactiveFormsModule,
    LlAutocomplete,
    LlAutocompleteTrigger,
    LlOption,
    LlInput,
    LlIcon,
    ...LL_FORM_FIELD_DIRECTIVES,
  ],
  template: `
    <ll-form-field style="max-width: 360px">
      <ll-label>Second region</ll-label>
      <ll-icon llPrefix>dns</ll-icon>
      <input
        llInput
        [formControl]="node"
        [llAutocomplete]="nodes"
        placeholder="Type a city"
        (input)="query.set($any($event.target).value)"
      />
      <ll-autocomplete #nodes autoActiveFirstOption [displayWith]="display">
        @for (n of filtered(); track n.id) {
          <ll-option [value]="n">{{ n.name }} · NODE-{{ n.id.toUpperCase() }}</ll-option>
        }
      </ll-autocomplete>
    </ll-form-field>
    <p class="ll-code-sm">value: {{ json(node.value) }}</p>
  `,
})
class AutocompleteDemo {
  readonly node = new FormControl<Node | string | null>(null);
  readonly query = signal('');
  readonly filtered = computed(() => {
    const q = this.query().toLowerCase();
    return NODES.filter((n) => n.name.toLowerCase().includes(q));
  });
  readonly display = (n: Node) => n.name;
  readonly json = (v: unknown) => JSON.stringify(v);
}

const meta = preview.meta({
  title: 'Components/Autocomplete',
  component: LlAutocomplete,
  subcomponents: { LlAutocompleteTrigger },
  parameters: {
    docs: {
      description: {
        component:
          'Suggestion panel for a text input. You filter the options; the trigger handles the panel, ' +
          'keyboard and forms. Import from `@litline/design/autocomplete`.',
      },
    },
  },
});

export const Filtered = meta.story({
  render: () => ({
    moduleMetadata: { imports: [AutocompleteDemo] },
    template: '<ll-autocomplete-demo />',
  }),
});
