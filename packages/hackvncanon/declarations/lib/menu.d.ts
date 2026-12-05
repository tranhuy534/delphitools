/** A menu entry: an item, or a rule between groups. */
export type CanonMenuEntry<Icon = unknown> = CanonMenuItem<Icon> | CanonMenuSeparator;
export interface CanonMenuSeparator {
    kind: 'separator';
}
export interface CanonMenuItem<Icon = unknown> {
    title: string;
    /** checkbox and radio items show `checked`; the consumer flips it on select. Radios group between separators. */
    kind?: 'item' | 'checkbox' | 'radio';
    checked?: boolean;
    icon?: Icon;
    /** Hint at the trailing edge, such as ⌘D; the app binds the key itself. */
    shortcut?: string;
    /** Focusable, not selectable. */
    disabled?: boolean;
    destructive?: boolean;
    /** A submenu, one level deep: the items of a submenu cannot open another. */
    items?: CanonMenuEntry<Icon>[];
}
export type CanonMenuRole = 'menuitem' | 'menuitemcheckbox' | 'menuitemradio';
export declare function isSeparator<Icon>(entry: CanonMenuEntry<Icon>): entry is CanonMenuSeparator;
export declare function menuRole(item: CanonMenuItem<unknown>): CanonMenuRole;
/** `index` moved by `step` in a ring of `count`; -1 steps into the ring from outside. */
export declare function wrap(index: number, step: number, count: number): number;
/** Keys typed within this many ms of each other search as one string. */
export declare const typeAheadMs = 500;
/**
 * The next title after `from` that starts with `typed`, ignoring case, or
 * -1. A longer string may match the item at `from` itself; one letter
 * typed again and again steps through the items it starts.
 */
export declare function typeAhead(titles: string[], typed: string, from: number): number;
//# sourceMappingURL=menu.d.ts.map