import Component from '@glimmer/component';
import { type ColourFormat, type Rgb } from '../lib/colour.ts';
import type CanonToastService from '../services/canon-toast.ts';
import '../styles/tokens.css';
import './canon-colour-strip.css';
export interface CanonColourStripSignature {
    Args: {
        colour: Rgb;
        /** Shows these colours as swatches instead, each copying its hex on a tap. */
        palette?: Rgb[];
        /** Nearest colour name for a hex. */
        nameOf?: (hex: string) => string;
        /** The value shown and copied; default hex. */
        format?: ColourFormat;
    };
    Element: HTMLDivElement;
}
/**
 * A strip along the bottom of a colour picture: swatch, nearest name, the
 * colour in the primary format; a tap copies the value. Place it under the
 * picture inside the same canvas.
 */
export default class CanonColourStrip extends Component<CanonColourStripSignature> {
    toast: CanonToastService;
    get value(): string;
    get name(): string | undefined;
    get swatchStyle(): import("@ember/template").TrustedHTML;
    get showsPalette(): boolean;
    copy: () => undefined;
}
//# sourceMappingURL=canon-colour-strip.d.ts.map