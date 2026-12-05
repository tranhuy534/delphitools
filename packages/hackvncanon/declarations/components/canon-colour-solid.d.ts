import Component from '@glimmer/component';
import { SolidState } from '../lib/colour-solid/solid.ts';
import { type Rgb } from '../lib/colour.ts';
import { type SolidSpace as Space } from '../lib/colour-space.ts';
import { type Vec4 } from '../lib/colour-solid/vec.ts';
import '../styles/tokens.css';
import './canon-colour-solid.css';
export interface CanonColourSolidSignature {
    Args: {
        /** Default `rgb`. */
        space?: Space;
        /**
         * The picked colour's channels, each 0...1 (chroma may pass 1), in
         * `space`'s units. Order: rgb r g b; hsl h l s; lab and oklab a L b;
         * cmyk c m y k; the rest hue, radius, height. Only cmyk uses the fourth.
         * A new `space` with an unchanged `point` converts the pick and reports
         * it through `onChange`. Default: a dark green.
         */
        point?: readonly number[];
        /** A change of `point` eases the drawing to it (`setPoint(_:animated:)`), as for a tap on a slider track. */
        animated?: boolean;
        /**
         * Index into `point` of the channel to slice along, 0...2. The solid
         * draws faint, the slice through the pick opaque, and a tap or a drag
         * picks on the slice; nothing is cut away. CMYK's black has no slice:
         * see `showsWhole`.
         */
        sliceAxis?: number | null;
        /**
         * Turns the slice to face the viewer and flattens the view, so a drag on
         * the slice moves the pick as on a 2D picker. A chroma or saturation
         * shell unrolls into a flat sheet.
         */
        isOrtho?: boolean;
        /** Fades the solid around a slice to opaque, while black changes. */
        showsWhole?: boolean;
        /** Without a slice, cuts away the part between the pick and the viewer. Default true. */
        cutsAway?: boolean;
        /** Further colours, drawn as small squares, hollow where the solid hides them. */
        marks?: readonly Rgb[];
        /**
         * Rows of a 3x3 matrix on sRGB that every drawn colour goes through
         * (`setVision(_:animated:)`); changes ease. Default identity.
         */
        vision?: readonly (readonly number[])[];
        /** After every pick, with the new point and its colour. */
        onChange?: (point: Vec4, colour: Rgb) => void;
        /** Nearest colour name, read out before the hex value. */
        closestName?: (colour: Rgb) => string;
    };
    Element: HTMLDivElement;
}
/**
 * A colour space drawn as a solid: drag to turn it, tap a face to pick the
 * colour there, drag from the pick to move it over the faces. The part of
 * the solid between the pick and the viewer is cut away. CMYK has four
 * channels: black is depth, and the CMY cube shrinks inside a wireframe of
 * black's range.
 */
export default class CanonColourSolid extends Component<CanonColourSolidSignature> {
    #private;
    state: SolidState;
    get label(): string;
    redraw(): void;
    /** Draws the solid and places the overlays now. */
    paint(): void;
    setup: import("ember-modifier").FunctionBasedModifier<{
        Args: {
            Positional: unknown[];
            Named: import("ember-modifier/-private/signature").EmptyObject;
        };
        Element: HTMLDivElement;
    }>;
    update: import("ember-modifier").FunctionBasedModifier<{
        Args: {
            Positional: [];
            Named: {
                space?: Space;
                point?: readonly number[];
                animated?: boolean;
                sliceAxis?: number | null;
                isOrtho?: boolean;
                showsWhole?: boolean;
                cutsAway?: boolean;
                marks?: readonly Rgb[];
                vision?: readonly (readonly number[])[];
            };
        };
        Element: HTMLDivElement;
    }>;
}
//# sourceMappingURL=canon-colour-solid.d.ts.map