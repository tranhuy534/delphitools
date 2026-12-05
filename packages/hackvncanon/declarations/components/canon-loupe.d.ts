import Component from '@glimmer/component';
import { type Rgb } from '../lib/colour.ts';
import '../styles/tokens.css';
import './canon-loupe.css';
export type CanonLoupePixels = ImageData | ImageBitmap | HTMLCanvasElement | HTMLImageElement;
export interface CanonLoupeSignature {
    Args: {
        /** The pixels around the sample point, one canvas pixel each, the sample in the middle. */
        pixels?: CanonLoupePixels;
        /** The sampled colour: the frame, and the ground behind missing pixels. */
        colour: Rgb;
    };
    Element: HTMLDivElement;
}
/**
 * The pixels around a sample point, magnified without smoothing, framed in
 * the sampled colour. Place it with `frame` from `lib/loupe.ts`; it takes
 * no pointer input.
 */
export default class CanonLoupe extends Component<CanonLoupeSignature> {
    get count(): number;
    get style(): import("@ember/template").TrustedHTML;
    draw: import("ember-modifier").FunctionBasedModifier<{
        Args: {
            Positional: [CanonLoupePixels | undefined];
            Named: import("ember-modifier/-private/signature").EmptyObject;
        };
        Element: HTMLCanvasElement;
    }>;
}
//# sourceMappingURL=canon-loupe.d.ts.map