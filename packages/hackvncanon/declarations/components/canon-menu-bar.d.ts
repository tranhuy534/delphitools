import Component from '@glimmer/component';
import { type CanonMenuEntry, type CanonMenuItem } from './canon-menu';
import '../styles/tokens.css';
import './canon-menu-bar.css';
export interface CanonMenuBarMenu {
    title: string;
    items: CanonMenuEntry[];
}
export interface CanonMenuBarSignature {
    Args: {
        menus: CanonMenuBarMenu[];
        /** The item, and the index of the menu it is in. */
        onSelect?: (item: CanonMenuItem, menu: number) => void;
    };
    Element: HTMLDivElement;
}
/**
 * A row of flush cells, each opening a menu. While one is open, the
 * pointer over another cell or the inline arrow keys move to its menu, as
 * in the macOS menu bar. Give it an `aria-label`.
 */
export default class CanonMenuBar extends Component<CanonMenuBarSignature> {
    #private;
    id: string;
    /** The cell in the tab order. */
    current: number;
    opened?: number;
    get cells(): {
        index: number;
        title: string;
        current: boolean;
        open: boolean;
    }[];
    cell(index: number): HTMLElement | null | undefined;
    panel(index: number): HTMLElement | null | undefined;
    openPanel(): HTMLElement | null | undefined;
    setup: import("ember-modifier").FunctionBasedModifier<{
        Args: {
            Positional: unknown[];
            Named: import("ember-modifier/-private/signature").EmptyObject;
        };
        Element: HTMLElement;
    }>;
    anchor: import("ember-modifier").FunctionBasedModifier<{
        Args: {
            Positional: [number];
            Named: import("ember-modifier/-private/signature").EmptyObject;
        };
        Element: HTMLElement;
    }>;
    /** Focus a cell; if a menu is open, the cell's menu replaces it with focus left on the cell. */
    move(to: number): void;
    cellKey: (index: number, event: KeyboardEvent) => void;
    hover: (index: number, event: PointerEvent) => void;
    focused: (index: number) => void;
    edge: (index: number, step: 1 | -1) => void;
    select: (index: number, item: CanonMenuItem) => void | undefined;
}
//# sourceMappingURL=canon-menu-bar.d.ts.map