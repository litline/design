import { Component, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { LlPaginator } from '@litline/design/paginator';
import { LlSort } from '@litline/design/sort';
import { firstValueFrom } from 'rxjs';
import { LlTableDataSource } from './table';

interface Row {
  id: string;
  n: number;
}

const ROWS: Row[] = [
  { id: 'b', n: 2 },
  { id: 'a', n: 10 },
  { id: 'c', n: 1 },
];

@Component({
  imports: [LlSort, LlPaginator],
  template: `<div llSort llSortActive="n" llSortDirection="desc"></div>
    <ll-paginator [pageSize]="2" />`,
})
class Host {
  readonly sort = viewChild.required(LlSort);
  readonly paginator = viewChild.required(LlPaginator);
}

describe('LlTableDataSource', () => {
  it('filters on any value', async () => {
    const source = new LlTableDataSource(ROWS);
    source.filter = 'C';
    expect(await firstValueFrom(source.connect())).toEqual([{ id: 'c', n: 1 }]);
  });

  it('sorts numbers numerically', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const source = new LlTableDataSource(ROWS);
    source.sort = fixture.componentInstance.sort();
    const rows = await firstValueFrom(source.connect());
    expect(rows.map((r) => r.n)).toEqual([10, 2, 1]);
  });

  it('pages and reports the length to the paginator', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const paginator = fixture.componentInstance.paginator();
    paginator.pageIndex.set(1);
    const source = new LlTableDataSource(ROWS);
    source.paginator = paginator;
    expect(await firstValueFrom(source.connect())).toEqual([{ id: 'c', n: 1 }]);
    expect(paginator.length()).toBe(3);
  });
});
