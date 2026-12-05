import Component from '@glimmer/component';
import { type Rgb } from '../lib/colour.ts';
import type CanonToastService from '../services/canon-toast.ts';
import '../styles/tokens.css';
import './canon-swatch.css';
export interface CanonSwatchSignature {
    Args: {
        colour: Rgb;
        /** Nearest colour name for a hex, read by assistive technology. */
        nameOf?: (hex: string) => string;
    };
    Element: HTMLButtonElement;
}
/**
 * One colour, its hex where it fits; a tap copies the hex. The swatch of a
 * CanonColourStrip palette. Its width comes from the parent (a grid cell or
 * a flex item that grows): it measures itself for the hex.
 */
export default class CanonSwatch extends Component<CanonSwatchSignature> {
    toast: CanonToastService;
    get hex(): string;
    get label(): string;
    get style(): import("@ember/template").TrustedHTML;
    copy: () => undefined;
}
//# sourceMappingURL=canon-swatch.d.ts.map