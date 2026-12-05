import Component from '@glimmer/component';
import '../styles/tokens.css';
import './canon-dual-list.css';
export interface CanonDualItem {
    id: string;
    name: string;
    caption?: string;
}
type Side = 'left' | 'right';
export interface CanonDualListSignature {
    Args: {
        left: CanonDualItem[];
        right: CanonDualItem[];
        leftTitle: string;
        rightTitle: string;
        /** Height of each list in px; default 240. */
        listHeight?: number;
        onMoveRight?: (id: string) => void;
        onMoveLeft?: (id: string) => void;
        /** Item id and a delta of -1 or 1. */
        onReorder?: (id: string, delta: -1 | 1) => void;
    };
    Element: HTMLDivElement;
}
/** Two columns with one selection between them; the right column can be reordered. */
export default class CanonDualList extends Component<CanonDualListSignature> {
    picked?: {
        side: Side;
        id: string;
    };
    id: string;
    /** The pick, while its item is still on that side. */
    get selection(): {
        side: Side;
        id: string;
    } | undefined;
    get selectedSide(): Side | undefined;
    get rightIndex(): number;
    get style(): import("@ember/template").TrustedHTML;
    rows(side: Side): {
        item: CanonDualItem;
        side: Side;
        selected: boolean;
    }[];
    get leftRows(): {
        item: CanonDualItem;
        side: Side;
        selected: boolean;
    }[];
    get rightRows(): {
        item: CanonDualItem;
        side: Side;
        selected: boolean;
    }[];
    select: (side: Side, id: string) => void;
    move: (side: Side) => void;
    reorder: (delta: -1 | 1) => void;
}
export {};
//# sourceMappingURL=canon-dual-list.d.ts.map