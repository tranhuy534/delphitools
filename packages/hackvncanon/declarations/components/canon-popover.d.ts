import Component from '@glimmer/component';
import type { ModifierLike } from '@glint/template';
import { type CanonPlacement } from '../lib/popover.ts';
import '../styles/tokens.css';
import './canon-popover.css';
export type CanonPopoverTrigger = ModifierLike<{
    Element: HTMLButtonElement;
}>;
export interface CanonPopoverSignature {
    Args: {
        /** Default bottom-start. The panel flips to the other side when it does not fit. */
        placement?: CanonPlacement;
    };
    Blocks: {
        /** Put `trigger` on the button that opens the panel. */
        trigger: [{
            trigger: CanonPopoverTrigger;
            close: () => void;
        }];
        content: [{
            close: () => void;
        }];
    };
    Element: HTMLDivElement;
}
/**
 * A panel anchored to the consumer's button. The button toggles it; a
 * click outside or Escape closes it, and focus inside goes back to the
 * button. Give the panel a role and a label (`role="dialog"
 * aria-label="…"`) and `autofocus` on what should take focus.
 */
export default class CanonPopover extends Component<CanonPopoverSignature> {
    #private;
    id: string;
    trigger: import("ember-modifier").FunctionBasedModifier<{
        Args: {
            Positional: unknown[];
            Named: import("ember-modifier/-private/signature").EmptyObject;
        };
        Element: HTMLButtonElement;
    }>;
    close: () => void;
}
//# sourceMappingURL=canon-popover.d.ts.map