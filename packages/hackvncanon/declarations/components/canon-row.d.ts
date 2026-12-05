import Component from '@glimmer/component';
import type { ComponentLike } from '@glint/template';
import '../styles/tokens.css';
import './canon-row.css';
export type CanonRowForm = 'plain' | 'flush' | 'stacked';
export interface CanonRowSignature {
    Args: {
        title: string;
        detail?: string;
        /** Shown before the title in a plain row. */
        icon?: ComponentLike;
        /**
         * plain: the control keeps air around it. flush: the control meets the
         * row's top, bottom and trailing edge behind a hairline. stacked: the
         * control spans the row below the label.
         */
        form?: CanonRowForm;
        /** Longest title among sibling rows, so a grid of rows stacks as one. */
        sizingTitle?: string;
    };
    /** The control; yields the title's id for aria-labelledby. */
    Blocks: {
        default: [titleId: string];
    };
    Element: HTMLDivElement;
}
/**
 * Label beside a control. A row too narrow for both puts the control below
 * the label.
 */
export default class CanonRow extends Component<CanonRowSignature> {
    titleId: string;
    get form(): CanonRowForm;
    get showsIcon(): boolean;
}
//# sourceMappingURL=canon-row.d.ts.map