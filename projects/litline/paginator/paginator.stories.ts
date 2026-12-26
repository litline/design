import { moduleMetadata } from '@storybook/angular-vite';
import { LlPaginator } from '@litline/design/paginator';
import preview from '../.storybook/preview';

const meta = preview.meta({
  title: 'Components/Paginator',
  component: LlPaginator,
  decorators: [moduleMetadata({ imports: [LlPaginator] })],
  parameters: {
    docs: {
      description: {
        component:
          'Page controls. Connect it to `LlTableDataSource.paginator` or listen to `(page)`. ' +
          'Labels come from `LlIntl`. Import from `@litline/design/paginator`.',
      },
    },
  },
});

export const Basic = meta.story({
  render: () => ({
    props: { last: null as unknown },
    template: `
      <ll-paginator [length]="137" [pageSize]="25" [pageSizeOptions]="[10, 25, 50]" showFirstLastButtons
        (page)="last = $event" />
      <p class="ll-code-sm">{{ last ? 'page ' + $any(last).pageIndex + ' · size ' + $any(last).pageSize : 'no event yet' }}</p>`,
  }),
});
