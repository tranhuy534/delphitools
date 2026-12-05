import Component from '@glimmer/component';
import type { Rgb } from '../lib/colour.ts';
import { type SolidPoint, type SolidSpace } from '../lib/colour-space.ts';
import '../styles/tokens.css';
import './canon-colour-controls.css';
/**
 * What a CanonColourSolid shows and what its controls change: the Swift
 * controls held the solid itself, so here both read one state. Pass
 * `space`, `point`, `animated`, `sliceAxis`, `isOrtho` and `showsWhole` to
 * the solid and `pick` as its `onChange`. A new space reaches the solid with
 * the old point; the solid converts it and reports it through `pick`.
 */
export declare class CanonColourSolidState {
    space: SolidSpace;
    point: SolidPoint;
    /** The last change of `point` eases, as after a tap on a slider track; drags and picks follow at once. */
    animated: boolean;
    /** The slider row that is the solid's slice; row 3, CMYK's black, never slices. */
    activeRow: number;
    /** Slices along the active row's channel; false cuts the solid away instead. */
    slices: boolean;
    /** The View plane switch. */
    viewPlane: boolean;
    /** True while CMYK's black changes. */
    showsWhole: boolean;
    constructor({ space, colour, activeRow, }?: {
        space?: SolidSpace;
        colour?: Rgb;
        activeRow?: number;
    });
    get colour(): Rgb;
    get isOrtho(): boolean;
    get sliceAxis(): number | undefined;
    setPoint(point: SolidPoint, animated: boolean): void;
    /** Eases to `colour`. */
    use: (colour: Rgb) => void;
    selectSpace(space: SolidSpace): void;
    /** The solid's change callback. */
    pick: (point: SolidPoint) => void;
}
export interface CanonColourControlsSignature {
    Args: {
        state: CanonColourSolidState;
        /** Title of the notation row; default Any notation. */
        notationTitle?: string;
        /** Leaves out the notation row, for a tool with its own input. */
        hidesNotation?: boolean;
    };
    /** Rows placed between the sliders and the View plane switch. */
    Blocks: {
        default: [];
    };
    Element: HTMLDivElement;
}
/**
 * Rows that drive a CanonColourSolid: any notation beside an eyedropper,
 * the space, one slider per channel and the View plane switch. The active
 * slider row is the solid's slice. Place it inside a CanonRows.
 */
export default class CanonColourControls extends Component<CanonColourControlsSignature> {
    get state(): CanonColourSolidState;
    get spaceIndex(): number;
    get rows(): {
        index: number;
        channel: import("../lib/colour-space.ts").SolidChannel;
        value: number;
        lit: boolean;
        longest: string;
    }[];
    selectSpace: (index: number) => void;
    slide: (index: number, value: number, dragging: boolean) => void;
    touch: import("ember-modifier").FunctionBasedModifier<{
        Args: {
            Positional: [number];
            Named: import("ember-modifier/-private/signature").EmptyObject;
        };
        Element: HTMLElement;
    }>;
    toggleViewPlane: (on: boolean) => void;
}
//# sourceMappingURL=canon-colour-controls.d.ts.map