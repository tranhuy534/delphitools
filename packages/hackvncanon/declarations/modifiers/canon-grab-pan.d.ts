import type { PanHandlers } from './canon-sideways-pan.ts';
export interface GrabPanHandlers extends PanHandlers {
    /** Whether a drag may begin at this point, in the element's own box. */
    grabs: (point: {
        x: number;
        y: number;
    }) => boolean;
}
/**
 * A drag in any direction that begins only on a handle (CanonGrabPan). A
 * touch that lands on a handle does not scroll the page; one anywhere else
 * does.
 */
declare const _default: import("ember-modifier").FunctionBasedModifier<{
    Args: {
        Positional: [];
        Named: GrabPanHandlers;
    };
    Element: HTMLElement;
}>;
export default _default;
//# sourceMappingURL=canon-grab-pan.d.ts.map