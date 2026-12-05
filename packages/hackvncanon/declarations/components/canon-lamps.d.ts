import type { TOC } from '@ember/component/template-only';
import '../styles/tokens.css';
import './canon-lamps.css';
export type CanonLamp = 'play' | 'pause' | 'loop' | 'record';
export interface CanonLampsSignature {
    Args: {
        /** Which lamps; every one is always present. Default play, pause, loop. */
        lamps?: readonly CanonLamp[];
        lit?: readonly CanonLamp[];
        /** A count per lamp; each change turns that lamp off for a split second. */
        flashes?: Partial<Record<CanonLamp, number>>;
    };
    Element: HTMLSpanElement;
}
export declare const transportLamps: CanonLamp[];
/** Milliseconds a lamp stays unlit when it blinks. */
export declare const lampBlinkMs = 120;
/** Transport lamps: every icon is always present, lit while its state holds. Record lights red. */
declare const CanonLamps: TOC<CanonLampsSignature>;
export default CanonLamps;
//# sourceMappingURL=canon-lamps.d.ts.map