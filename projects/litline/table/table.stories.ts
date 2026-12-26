import { afterNextRender, Component, viewChild } from '@angular/core';
import { LlColor } from '@litline/design/core';
import { LlBadge } from '@litline/design/badge';
import { LlButton } from '@litline/design/button';
import { LL_CARD } from '@litline/design/card';
import { LL_FORM_FIELD_DIRECTIVES } from '@litline/design/form-field';
import { LlIcon } from '@litline/design/icon';
import { LlInput } from '@litline/design/input';
import { LlPaginator } from '@litline/design/paginator';
import { LL_SORT, LlSort, LlSortHeader } from '@litline/design/sort';
import { LL_TABLE, LlTableDataSource, LlTable } from '@litline/design/table';
import preview from '../.storybook/preview';

interface Session {
  id: string;
  device: string;
  issued: string;
  status: 'current' | 'passkey' | 'idle' | 'expiring';
}

const DEVICES = [
  'macOS 15.2 · Firefox 133',
  'iOS 18.1 · Safari',
  'Linux 6.11 · Terminal',
  'Windows 11 · Edge',
  'Android 15 · Chrome',
];
const CITIES = ['Tokyo', 'Osaka', 'Kyoto', 'Sapporo', 'Fukuoka'];
const STATUSES: Session['status'][] = ['passkey', 'idle', 'expiring'];
const SESSIONS: Session[] = Array.from({ length: 23 }, (_, i) => ({
  id: `ses_${(0x8c19e04a + i * 7919).toString(16).slice(-8)}`,
  device: `${DEVICES[i % 5]} (${CITIES[(i * 3) % 5]}, JP)`,
  issued: `2026-12-${String(20 - (i % 19)).padStart(2, '0')} ${String((9 + i) % 24).padStart(2, '0')}:${String((i * 13) % 60).padStart(2, '0')}`,
  status: i === 0 ? 'current' : STATUSES[i % 3],
}));

const BADGE = { current: 'app', passkey: 'info', idle: 'neutral', expiring: 'warning' } as const;

@Component({
  selector: 'll-table-demo',
  imports: [
    ...LL_TABLE,
    ...LL_SORT,
    ...LL_CARD,
    ...LL_FORM_FIELD_DIRECTIVES,
    LlPaginator,
    LlBadge,
    LlButton,
    LlInput,
    LlIcon,
  ],
  template: `
    <ll-card>
      <ll-card-header>
        <span>Recent files</span>
        <button ll-button="tonal" color="error" size="sm">Revoke other sessions</button>
      </ll-card-header>
      <div style="padding: 12px 24px">
        <ll-form-field style="max-width: 320px">
          <ll-icon llPrefix>search</ll-icon>
          <input
            llInput
            aria-label="Filter sessions"
            placeholder="Filter…"
            (input)="sessions.filter = $any($event.target).value"
          />
        </ll-form-field>
      </div>
      <div class="ll-table-container">
        <table
          ll-table
          [dataSource]="sessions"
          llSort
          llSortActive="issued"
          llSortDirection="desc"
          interactive
        >
          <ng-container llColumnDef="id">
            <th ll-header-cell *llHeaderCellDef ll-sort-header>Session ID</th>
            <td ll-cell *llCellDef="let s" class="ll-cell--mono">{{ s.id }}</td>
          </ng-container>
          <ng-container llColumnDef="device">
            <th ll-header-cell *llHeaderCellDef>Device / location</th>
            <td ll-cell *llCellDef="let s">{{ s.device }}</td>
          </ng-container>
          <ng-container llColumnDef="issued">
            <th ll-header-cell *llHeaderCellDef ll-sort-header>Issued at</th>
            <td ll-cell *llCellDef="let s" class="ll-cell--mono ll-cell--muted">{{ s.issued }}</td>
          </ng-container>
          <ng-container llColumnDef="status">
            <th ll-header-cell *llHeaderCellDef ll-sort-header>Status</th>
            <td ll-cell *llCellDef="let s">
              <ll-badge [color]="badge[s.status]">{{ s.status }}</ll-badge>
            </td>
          </ng-container>
          <ng-container llColumnDef="action">
            <th ll-header-cell *llHeaderCellDef class="ll-cell--end">Action</th>
            <td ll-cell *llCellDef="let s" class="ll-cell--end">
              @if (s.status === 'current') {
                <span class="ll-caption">This device</span>
              } @else {
                <button ll-button="tonal" color="error" size="sm">Revoke</button>
              }
            </td>
          </ng-container>
          <tr ll-header-row *llHeaderRowDef="columns"></tr>
          <tr ll-row *llRowDef="let row; columns: columns"></tr>
          <tr *llNoDataRow>
            <td [attr.colspan]="columns.length">No sessions match the filter.</td>
          </tr>
        </table>
      </div>
      <ll-paginator [pageSize]="5" [pageSizeOptions]="[5, 10, 25]" />
    </ll-card>
  `,
})
class TableDemo {
  readonly columns = ['id', 'device', 'issued', 'status', 'action'];
  readonly badge: Record<string, LlColor> = BADGE;
  readonly sessions = new LlTableDataSource(SESSIONS);
  private readonly sort = viewChild.required(LlSort);
  private readonly paginator = viewChild.required(LlPaginator);

  constructor() {
    afterNextRender(() => {
      this.sessions.sort = this.sort();
      this.sessions.paginator = this.paginator();
    });
  }
}

const meta = preview.meta({
  title: 'Components/Table',
  component: LlTable,
  subcomponents: { LlSort, LlSortHeader, LlPaginator },
  parameters: {
    docs: {
      description: {
        component:
          'Data table on a native `<table>`, built on `@angular/cdk/table` with the `mat-table` API. ' +
          '`LlTableDataSource` filters, sorts (`@litline/design/sort`) and pages (`@litline/design/paginator`) on the client. ' +
          'Cell helpers: `.ll-cell--mono`, `.ll-cell--muted`, `.ll-cell--end`. Import `LL_TABLE` from `@litline/design/table`.',
      },
    },
  },
});

export const SortFilterPage = meta.story({
  name: 'Sort, filter & page',
  render: () => ({ moduleMetadata: { imports: [TableDemo] }, template: '<ll-table-demo />' }),
});
