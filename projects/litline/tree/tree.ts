import {
  CDK_TREE_NODE_OUTLET_NODE,
  CdkNestedTreeNode,
  CdkTree,
  CdkTreeNode,
  CdkTreeNodeDef,
  CdkTreeNodeOutlet,
  CdkTreeNodePadding,
  CdkTreeNodeToggle,
} from '@angular/cdk/tree';
import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  inject,
  Input,
  numberAttribute,
  ViewChild,
  ViewContainerRef,
  ViewEncapsulation,
} from '@angular/core';

/** Where the children of a nested node render: `<div llTreeNodeOutlet></div>`. */
@Directive({
  selector: '[llTreeNodeOutlet]',
  providers: [{ provide: CdkTreeNodeOutlet, useExisting: LlTreeNodeOutlet }],
})
export class LlTreeNodeOutlet implements CdkTreeNodeOutlet {
  readonly viewContainer = inject(ViewContainerRef);
  readonly _node = inject(CDK_TREE_NODE_OUTLET_NODE, { optional: true });
}

/**
 * Hierarchical list, built on `@angular/cdk/tree` with the same API as `mat-tree`.
 *
 *   <ll-tree [dataSource]="nodes" [childrenAccessor]="children">
 *     <ll-tree-node *llTreeNodeDef="let node" llTreeNodePadding>{{ node.name }}</ll-tree-node>
 *     <ll-tree-node *llTreeNodeDef="let node; when: hasChildren" llTreeNodePadding isExpandable>
 *       <button ll-icon-button="text" size="sm" llTreeNodeToggle [attr.aria-label]="'Toggle ' + node.name">
 *         <ll-icon class="ll-tree-chevron">chevron_right</ll-icon>
 *       </button>
 *       {{ node.name }}
 *     </ll-tree-node>
 *   </ll-tree>
 */
@Component({
  selector: 'll-tree',
  exportAs: 'llTree',
  imports: [LlTreeNodeOutlet],
  template: '<ng-container llTreeNodeOutlet />',
  styleUrl: 'tree.scss',
  encapsulation: ViewEncapsulation.None,
  // The CDK tree drives its own rendering.
  changeDetection: ChangeDetectionStrategy.Eager,
  providers: [{ provide: CdkTree, useExisting: LlTree }],
  host: { class: 'll-tree' },
})
export class LlTree<T, K = T> extends CdkTree<T, K> {
  @ViewChild(LlTreeNodeOutlet, { static: true }) override _nodeOutlet: LlTreeNodeOutlet =
    undefined!;
}

/** Template for a kind of node: `*llTreeNodeDef="let node; when: isFolder"`. */
@Directive({
  selector: '[llTreeNodeDef]',
  providers: [{ provide: CdkTreeNodeDef, useExisting: LlTreeNodeDef }],
  inputs: [{ name: 'when', alias: 'llTreeNodeDefWhen' }],
})
export class LlTreeNodeDef<T> extends CdkTreeNodeDef<T> {
  @Input('llTreeNode') data: T = undefined!;
}

/** A row of the tree. */
@Directive({
  selector: 'll-tree-node',
  exportAs: 'llTreeNode',
  providers: [{ provide: CdkTreeNode, useExisting: LlTreeNode }],
  outputs: ['activation', 'expandedChange'],
  host: {
    class: 'll-tree-node',
    '[class.ll-tree-node--expanded]': 'isExpanded',
    '[class.ll-tree-node--disabled]': 'isDisabled',
  },
})
export class LlTreeNode<T, K = T> extends CdkTreeNode<T, K> {
  @Input({ transform: (v: unknown) => v === '' || !!v })
  get disabled(): boolean {
    return this.isDisabled;
  }
  set disabled(value: boolean) {
    this.isDisabled = value;
  }
}

/** A node that renders its children inside `llTreeNodeOutlet`. */
@Directive({
  selector: 'll-nested-tree-node',
  exportAs: 'llNestedTreeNode',
  providers: [
    { provide: CdkNestedTreeNode, useExisting: LlNestedTreeNode },
    { provide: CdkTreeNode, useExisting: LlNestedTreeNode },
    { provide: CDK_TREE_NODE_OUTLET_NODE, useExisting: LlNestedTreeNode },
  ],
  outputs: ['activation', 'expandedChange'],
  host: {
    class: 'll-tree-node ll-nested-tree-node',
    '[class.ll-tree-node--expanded]': 'isExpanded',
  },
})
export class LlNestedTreeNode<T, K = T> extends CdkNestedTreeNode<T, K> {
  @Input('llNestedTreeNode') node: T = undefined!;
}

/** Indents a flat node by its level. */
@Directive({
  selector: '[llTreeNodePadding]',
  providers: [{ provide: CdkTreeNodePadding, useExisting: LlTreeNodePadding }],
})
export class LlTreeNodePadding<T, K = T> extends CdkTreeNodePadding<T, K> {
  @Input({ alias: 'llTreeNodePadding', transform: numberAttribute })
  override get level(): number {
    return this._level;
  }
  override set level(value: number) {
    this._setLevelInput(value);
  }

  @Input('llTreeNodePaddingIndent')
  override get indent(): number | string {
    return this._indent;
  }
  override set indent(indent: number | string) {
    this._setIndentInput(indent);
  }
}

/** Expands or collapses its node on click. */
@Directive({
  selector: '[llTreeNodeToggle]',
  providers: [{ provide: CdkTreeNodeToggle, useExisting: LlTreeNodeToggle }],
  inputs: [{ name: 'recursive', alias: 'llTreeNodeToggleRecursive' }],
  host: { class: 'll-tree-node-toggle' },
})
export class LlTreeNodeToggle<T, K = T> extends CdkTreeNodeToggle<T, K> {}

export const LL_TREE = [
  LlTree,
  LlTreeNode,
  LlNestedTreeNode,
  LlTreeNodeDef,
  LlTreeNodePadding,
  LlTreeNodeToggle,
  LlTreeNodeOutlet,
] as const;
