import Component from '@glimmer/component';
import type { ModifierLike } from '@glint/template';
import { type CanonPlacement } from '../lib/popover.ts';
import '../styles/tokens.css';
import './canon-popover.css';
import './canon-tooltip.css';
export interface CanonTooltipSignature {
    Args: {
        text: string;
        /** Default top. */
        placement?: CanonPlacement;
    };
    /** Put `trigger` on the element the hint describes. */
    Blocks: {
        default: [{
            trigger: ModifierLike<{
                Element: HTMLElement;
            }>;
        }];
    };
    Element: HTMLDivElement;
}
/** The pointer may cross the gap onto the hint in this many ms before it hides. */
export declare const tooltipGraceMs = 100;
/**
 * A hint shown while the pointer is over the trigger or keyboard focus is
 * on it. Escape and a press hide it.
 */
export default class CanonTooltip extends Component<CanonTooltipSignature> {
    id: string;
    trigger: import("ember-modifier").FunctionBasedModifier<{
        Args: {
            Positional: unknown[];
            Named: import("ember-modifier/-private/signature").EmptyObject;
        };
        Element: HTMLElement;
    }>;
}
//# sourceMappingURL=canon-tooltip.d.ts.map