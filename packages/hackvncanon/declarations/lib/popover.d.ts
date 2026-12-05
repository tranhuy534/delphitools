/** The side of the anchor a popover opens on, then the edge both share; no edge centres it. */
export type CanonPlacement = 'top' | 'top-start' | 'top-end' | 'bottom' | 'bottom-start' | 'bottom-end' | 'left' | 'left-start' | 'left-end' | 'right' | 'right-start' | 'right-end';
/** CSS anchor positioning for a placement: the area, its fallbacks, and the margin that makes the gap. */
export declare function placementStyle(placement: CanonPlacement): {
    area: string;
    fallbacks: string;
    gap: "margin-block-end" | "margin-block-start" | "margin-inline-end" | "margin-inline-start";
};
export interface AttachOptions {
    placement: CanonPlacement;
    /** The anchor is a button that toggles the panel natively (popovertarget) and shows aria-expanded. */
    invokes?: boolean;
    /** aria-haspopup on the invoking button. */
    haspopup?: 'menu' | 'dialog';
    /** Space between anchor and panel; default --canon-popover-gap. */
    gap?: string;
    /** Takes focus back when the panel closes with focus inside it; default the anchor. */
    returnFocus?: () => Element | null | undefined;
}
/**
 * Anchors `panel` (a `[popover]`) to `anchor` and returns the undo. The
 * panel pops in on open and hands focus back when it closes.
 */
export declare function attach(panel: HTMLElement, anchor: HTMLElement, options: AttachOptions): () => void;
/** The panel a trigger modifier opens: rendered beside the trigger, found by id. */
export declare function panelFor(trigger: Element, id: string): HTMLElement;
/**
 * Focus left `panel` for somewhere outside it. A press on the panel's own
 * trigger does not count: its click toggles the panel closed.
 */
export declare function focusLeaves(panel: HTMLElement, event: FocusEvent): boolean;
/**
 * Runs `open` now, or once a press still `held` ends. WebKit and Firefox
 * light-dismiss an auto popover shown during a press when its pointerup
 * lands outside it, and macOS fires `contextmenu` while the button is down.
 */
export declare function afterPress(held: boolean, open: () => void): void;
export declare function isOpen(panel: Element): boolean;
export declare function hide(panel: HTMLElement): void;
//# sourceMappingURL=popover.d.ts.map