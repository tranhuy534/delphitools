import Component from '@glimmer/component';
import { type ColourFormat, type Rgb } from '../lib/colour.ts';
import type CanonToastService from '../services/canon-toast.ts';
import '../styles/tokens.css';
import './canon-palette-card.css';
export interface CanonPaletteCardSignature {
    Args: {
        title: string;
        colours: Rgb[];
        /** Height of the swatches in px. */
        height?: number;
        selected?: number;
        onSelect?: (index: number | undefined) => void;
        /** Nearest colour name for a hex, shown on the widened swatch. */
        nameOf?: (hex: string) => string;
        /** The app's colour format settings; the widened swatch shows the first that is not hex. */
        primaryFormat?: ColourFormat;
        secondaryFormat?: ColourFormat;
    };
    Blocks: {
        /** A choice between palettes, under the heading: a CanonSegmented. */
        picker: [];
        /** Flush cells in a bar under the swatches: CanonButtons of kind cell. */
        actions: [];
    };
    Element: HTMLDivElement;
}
/** Width of the widened swatch against the others. */
export declare const widened = 3;
/**
 * A palette as swatches meeting at hairlines, under a heading. A tap widens
 * a swatch to show its name and values; a tap on the widened swatch copies
 * its hex.
 */
export default class CanonPaletteCard extends Component<CanonPaletteCardSignature> {
    toast: CanonToastService;
    picked?: {
        index: number;
        over: number | undefined;
    };
    get selected(): number | undefined;
    get stripStyle(): import("@ember/template").TrustedHTML;
    get detailFormat(): ColourFormat;
    get swatches(): {
        index: number;
        hex: string;
        wide: boolean;
        name: string | undefined;
        label: string;
        details: string;
        style: import("@ember/template").TrustedHTML;
    }[];
    tap: (index: number) => void;
}
//# sourceMappingURL=canon-palette-card.d.ts.map