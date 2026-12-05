import Component from '@glimmer/component';
import type { ComponentLike } from '@glint/template';
import { type CommandEntry } from '../lib/command.ts';
import '../styles/tokens.css';
import './canon-command.css';
export interface CanonCommandItem extends CommandEntry {
    /** Rendered before the title; the consumer supplies it. */
    icon?: ComponentLike;
    /** Keys drawn as key caps at the end of the row, `['⌘', 'K']`. */
    shortcut?: string[];
    /** A second line: where it lives, or the query an answer answers. */
    detail?: string;
}
export interface CanonCommandSignature {
    Args: {
        items: CanonCommandItem[];
        placeholder?: string;
        /** Accessible name of the field and the list; default Search. */
        label?: string;
        /** Shown when nothing matches; default No results. */
        empty?: string;
        /** Draws the 2 px tool frame; leave off inside a CanonDialog. */
        framed?: boolean;
        /** A click, or Enter on the active row. */
        onSelect?: (item: CanonCommandItem) => void;
        /** Every edit of the query, so the owner can add answer items for it. */
        onQuery?: (query: string) => void;
    };
    Element: HTMLDivElement;
}
interface Row {
    item: CanonCommandItem;
    index: number;
    id: string;
}
/**
 * The search and command palette (the macOS Omnibox): a combobox field over
 * a listbox of grouped rows. Focus stays in the field; the arrow keys move
 * the active row, wrapping, Enter selects it, Escape clears the query.
 */
export default class CanonCommand extends Component<CanonCommandSignature> {
    query: string;
    /** Row index the keys or the pointer moved to; -1 is the first enabled row. */
    chosen: number;
    listId: string;
    get label(): string;
    get groups(): {
        name: string | undefined;
        headingId: string;
        rows: Row[];
    }[];
    get rows(): Row[];
    get activeIndex(): number;
    get activeId(): string | undefined;
    isActive: (row: Row) => boolean;
    input: (event: Event) => void;
    setQuery(query: string): void;
    pick: (item: CanonCommandItem) => void;
    hover: (index: number) => void;
    keydown: (event: KeyboardEvent) => void;
}
export {};
//# sourceMappingURL=canon-command.d.ts.map