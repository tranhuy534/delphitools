import Component from '@glimmer/component';
import '../styles/tokens.css';
import './canon-image-compare.css';
export interface CanonImageCompareSignature {
    Args: {
        /** URL of the original. */
        before?: string;
        /** URL of the result. */
        after?: string;
        /** The result could not be made: the original dims and `failure` shows. */
        failed?: boolean;
        /** Shown over the original when `failed`. */
        failure?: string;
        beforeTitle?: string;
        afterTitle?: string;
    };
    Element: HTMLDivElement;
}
/**
 * One picture, the original on the leading side of a draggable divider and
 * the result on the other; a tap moves the divider. To assistive technology
 * it is a slider.
 */
export default class CanonImageCompare extends Component<CanonImageCompareSignature> {
    #private;
    /** Share of the width that shows the original. */
    split: number;
    springs: boolean;
    get comparing(): boolean;
    get beforeTitle(): string;
    get afterTitle(): string;
    get percent(): number;
    get style(): import("@ember/template").TrustedHTML;
    move(element: HTMLElement, clientX: number, springs: boolean): void;
    onBegin: () => void;
    onMove: (event: PointerEvent) => void;
    onClick: (event: MouseEvent) => void;
    onKey: (event: KeyboardEvent) => void;
}
//# sourceMappingURL=canon-image-compare.d.ts.map