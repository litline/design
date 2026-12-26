import { moduleMetadata } from '@storybook/angular-vite';
import { LlIconButton } from '@litline/design/button';
import { LlIcon } from '@litline/design/icon';
import {
  LL_TREE,
  LlTree,
  LlTreeNode,
  LlTreeNodePadding,
  LlTreeNodeToggle,
} from '@litline/design/tree';
import preview from '../.storybook/preview';

interface Node {
  name: string;
  icon: string;
  children?: Node[];
}

const ORG: Node[] = [
  {
    name: 'Travel',
    icon: 'domain',
    children: [
      {
        name: 'Japan 2026',
        icon: 'folder',
        children: [
          { name: 'Naoshima', icon: 'public' },
          { name: 'Kyoto', icon: 'api' },
        ],
      },
      { name: 'Portugal', icon: 'folder', children: [{ name: 'Lisbon', icon: 'public' }] },
      { name: 'README', icon: 'description' },
    ],
  },
];

const meta = preview.meta({
  title: 'Components/Tree',
  component: LlTree,
  subcomponents: { LlTreeNode, LlTreeNodePadding, LlTreeNodeToggle },
  decorators: [moduleMetadata({ imports: [...LL_TREE, LlIconButton, LlIcon] })],
  parameters: {
    docs: {
      description: {
        component:
          'Hierarchy on `@angular/cdk/tree` with the `mat-tree` API (`childrenAccessor` or `levelAccessor`). ' +
          'Arrow keys move and expand. Import `LL_TREE` from `@litline/design/tree`.',
      },
    },
  },
});

export const Flat = meta.story({
  render: () => ({
    props: {
      data: ORG,
      children: (n: Node) => n.children ?? [],
      hasChildren: (_: number, n: Node) => !!n.children?.length,
    },
    template: `
      <ll-tree [dataSource]="data" [childrenAccessor]="children" style="max-width: 360px">
        <ll-tree-node *llTreeNodeDef="let node" llTreeNodePadding>
          <ll-icon>{{ node.icon }}</ll-icon> {{ node.name }}
        </ll-tree-node>
        <ll-tree-node *llTreeNodeDef="let node; when: hasChildren" llTreeNodePadding [isExpandable]="true">
          <button ll-icon-button="text" size="sm" llTreeNodeToggle [attr.aria-label]="'Toggle ' + node.name">
            <ll-icon class="ll-tree-chevron">chevron_right</ll-icon>
          </button>
          <ll-icon>{{ node.icon }}</ll-icon> {{ node.name }}
        </ll-tree-node>
      </ll-tree>`,
  }),
});
