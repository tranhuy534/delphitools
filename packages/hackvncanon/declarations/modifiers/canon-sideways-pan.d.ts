export interface PanHandlers {
    onBegin?: (event: PointerEvent) => void;
    onMove?: (event: PointerEvent) => void;
    onEnd?: (event: PointerEvent) => void;
}
/**
 * A sideways drag inside a scrolling page (CanonSidewaysPan). The page keeps
 * vertical touch scrolling through `touch-action: pan-y`; a drag that is not
 * clearly sideways after a few px never begins.
 */
declare const _default: import("ember-modifier").FunctionBasedModifier<{
    Args: {
        Positional: [];
        Named: PanHandlers;
    };
    Element: HTMLElement;
}>;
export default _default;
//# sourceMappingURL=canon-sideways-pan.d.ts.map