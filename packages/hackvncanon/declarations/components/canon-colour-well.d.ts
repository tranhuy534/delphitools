import Component from '@glimmer/component';
import { type ColourFormat, type Rgb } from '../lib/colour.ts';
import '../styles/tokens.css';
import './canon-colour-well.css';
export interface CanonColourWellSignature {
    Args: {
        /** Caption over the hex, and the swatch's accessible name. */
        label?: string;
        colour: Rgb;
        /** The app's primary colour format, echoed under the hex unless it is hex. */
        format?: ColourFormat;
        onChange?: (colour: Rgb) => void;
    };
    Element: HTMLDivElement;
}
/** Swatch cell that opens the system picker, beside a hex field. */
export default class CanonColourWell extends Component<CanonColourWellSignature> {
    get hex(): string;
    get digits(): string;
    get swatchStyle(): import("@ember/template").TrustedHTML;
    get echo(): string | undefined;
    picked: (event: Event) => void;
    typed: (event: Event) => void;
    done: (event: KeyboardEvent) => void;
}
//# sourceMappingURL=canon-colour-well.d.ts.map