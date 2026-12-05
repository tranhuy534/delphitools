import type { TOC } from '@ember/component/template-only';
import '../styles/tokens.css';
import './canon-stepper.css';
export interface CanonStepperSignature {
    Args: {
        /** Called with -1 or 1; repeats while a button is held. */
        onStep: (direction: -1 | 1) => void;
        disabled?: boolean;
    };
    /** The middle cell, usually a field and its unit. A click anywhere in it focuses the field. */
    Blocks: {
        default: [];
    };
    Element: HTMLDivElement;
}
/** Minus and plus cells either side of a field's cell, divided by hairlines. */
declare const CanonStepper: TOC<CanonStepperSignature>;
export default CanonStepper;
//# sourceMappingURL=canon-stepper.d.ts.map