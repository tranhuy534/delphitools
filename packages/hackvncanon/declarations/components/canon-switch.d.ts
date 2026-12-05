import Component from '@glimmer/component';
import '../styles/tokens.css';
import './canon-switch.css';
export interface CanonSwitchSignature {
    Args: {
        on?: boolean;
        disabled?: boolean;
        onChange?: (on: boolean) => void;
    };
    Element: HTMLInputElement;
}
/** An on/off switch: a native checkbox with the switch role. */
export default class CanonSwitch extends Component<CanonSwitchSignature> {
    flipped?: {
        on: boolean;
        over: boolean | undefined;
    };
    get on(): boolean;
    change: (event: Event) => void;
}
//# sourceMappingURL=canon-switch.d.ts.map