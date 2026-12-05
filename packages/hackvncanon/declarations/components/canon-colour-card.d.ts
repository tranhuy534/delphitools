import Component from '@glimmer/component';
import { type ColourFormat, type Rgb } from '../lib/colour.ts';
import '../styles/tokens.css';
import './canon-colour-card.css';
export interface CanonColourCardSignature {
    Args: {
        colour: Rgb;
        /**
         * chip: swatch above, name and three values below. row: swatch at the
         * leading edge, name and one value beside it, for lists.
         */
        layout?: 'chip' | 'row';
        /** Shown instead of the nearest named colour. */
        name?: string;
        /** Nearest colour name for a hex. */
        nameOf?: (hex: string) => string;
        /** The app's colour format settings; default hex and rgb. */
        primaryFormat?: ColourFormat;
        secondaryFormat?: ColourFormat;
    };
    Element: HTMLDivElement;
}
/**
 * A paint chip: the colour over its name and values. The swatch carries
 * white and black type with their contrast ratios; each value line copies
 * itself on a tap.
 */
export default class CanonColourCard extends Component<CanonColourCardSignature> {
    get layout(): "chip" | "row";
    get hex(): string;
    get name(): string;
    get swatchStyle(): import("@ember/template").TrustedHTML;
    get lines(): {
        label: string;
        value: string;
    }[];
    get inks(): {
        figure: string;
        style: import("@ember/template").TrustedHTML;
    }[];
}
//# sourceMappingURL=canon-colour-card.d.ts.map