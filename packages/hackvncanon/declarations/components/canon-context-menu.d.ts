import Component from '@glimmer/component';
import { type CanonMenuEntry, type CanonMenuItem } from './canon-menu';
import '../styles/tokens.css';
import './canon-context-menu.css';
export interface CanonContextMenuSignature {
    Args: {
        items: CanonMenuEntry[];
        onSelect?: (item: CanonMenuItem) => void;
    };
    /** The area the menu belongs to. */
    Blocks: {
        default: [];
    };
    Element: HTMLDivElement;
}
/**
 * A menu opened at the pointer by a secondary click in the area, or below
 * the focused element by Shift+F10 or the context menu key. Focus goes
 * back to where it was when the menu closes.
 */
export default class CanonContextMenu extends Component<CanonContextMenuSignature> {
    #private;
    setup: import("ember-modifier").FunctionBasedModifier<{
        Args: {
            Positional: unknown[];
            Named: import("ember-modifier/-private/signature").EmptyObject;
        };
        Element: HTMLElement;
    }>;
    select: (item: CanonMenuItem) => void | undefined;
}
//# sourceMappingURL=canon-context-menu.d.ts.map