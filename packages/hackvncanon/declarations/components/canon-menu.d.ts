import Component from '@glimmer/component';
import type { ComponentLike, ModifierLike } from '@glint/template';
import { type CanonMenuEntry as Entry, type CanonMenuItem as Item, type CanonMenuRole } from '../lib/menu.ts';
import { type CanonPlacement } from '../lib/popover.ts';
import '../styles/tokens.css';
import './canon-popover.css';
import './canon-menu.css';
export type CanonMenuEntry = Entry<ComponentLike>;
export type CanonMenuItem = Item<ComponentLike>;
/** Opens a CanonMenuList panel if it is closed and focuses its first or last item, or leaves focus where it is. */
export declare function showMenu(panel: HTMLElement, focus: 'first' | 'last' | 'none'): void;
interface Row {
    index: number;
    item?: CanonMenuItem;
    role?: CanonMenuRole;
    checked?: string;
    sub?: CanonMenuEntry[];
    subId?: string;
}
export interface CanonMenuListSignature {
    Args: {
        items: CanonMenuEntry[];
        onSelect: (item: CanonMenuItem) => void;
        /** Arrow keys past the inline edge: 1 towards the end, -1 towards the start. A menu bar moves to its neighbour. */
        onEdge?: (step: 1 | -1) => void;
        /** A submenu: the inline start arrow closes it, and its items open no further menus. */
        sub?: boolean;
    };
    Element: HTMLDivElement;
}
/**
 * The popover panel of a menu (role menu) that CanonMenu, CanonContextMenu
 * and CanonMenuBar open. The owner anchors it with `attach` and opens it
 * with its trigger or `showMenu`.
 */
export declare class CanonMenuList extends Component<CanonMenuListSignature> {
    #private;
    id: string;
    get rows(): Row[];
    /** A column for checks or icons when any item has one, so titles line up. */
    get checks(): boolean;
    get icons(): boolean;
    setup: import("ember-modifier").FunctionBasedModifier<{
        Args: {
            Positional: unknown[];
            Named: import("ember-modifier/-private/signature").EmptyObject;
        };
        Element: HTMLElement;
    }>;
    submenu: import("ember-modifier").FunctionBasedModifier<{
        Args: {
            Positional: [number];
            Named: import("ember-modifier/-private/signature").EmptyObject;
        };
        Element: HTMLElement;
    }>;
    subPanel(row: Row): HTMLElement | undefined;
    select: (item: CanonMenuItem) => void;
    activate: (row: Row, event: MouseEvent) => void;
    hover: (row: Row, event: PointerEvent) => void;
    keydown: (event: KeyboardEvent) => void;
    typeAhead(event: KeyboardEvent, items: HTMLElement[], at: number): boolean;
    focusout: (event: FocusEvent) => void;
}
export interface CanonMenuSignature {
    Args: {
        items: CanonMenuEntry[];
        /** Default bottom-start. */
        placement?: CanonPlacement;
        onSelect?: (item: CanonMenuItem) => void;
    };
    /** Put `trigger` on the button that opens the menu. */
    Blocks: {
        default: [
            {
                trigger: ModifierLike<{
                    Element: HTMLButtonElement;
                }>;
            }
        ];
    };
    Element: HTMLDivElement;
}
/**
 * A dropdown menu opened by the consumer's button: a click, Enter or Space
 * opens it at the first item, the down and up arrows at the first and last.
 * Choosing an item closes it and reports the item.
 */
export default class CanonMenu extends Component<CanonMenuSignature> {
    id: string;
    trigger: import("ember-modifier").FunctionBasedModifier<{
        Args: {
            Positional: unknown[];
            Named: import("ember-modifier/-private/signature").EmptyObject;
        };
        Element: HTMLButtonElement;
    }>;
    select: (item: CanonMenuItem) => void | undefined;
}
export {};
//# sourceMappingURL=canon-menu.d.ts.map