import Component from '@glimmer/component';
import { Hold } from '../lib/hold.ts';
import '../styles/tokens.css';
export interface CanonNumberFieldSignature {
    Args: {
        value: number;
        min?: number;
        max?: number;
        step?: number;
        /** Muted, after the number. */
        unit?: string;
        /** Id of the element that names the field, such as a row title. */
        labelledBy?: string;
        label?: string;
        disabled?: boolean;
        /** The field then shows `value`: a change the consumer does not take reverts when typing ends. Without it the field keeps its own. */
        onChange?: (value: number) => void;
    };
    Element: HTMLDivElement;
}
/** Integer with step buttons either side. Arrow keys step too. */
export default class CanonNumberField extends Component<CanonNumberFieldSignature> {
    hold: Hold<number>;
    draft?: string;
    get min(): number;
    get max(): number;
    get value(): number;
    get text(): string;
    commit(value: number): void;
    nudge: (direction: -1 | 1) => void;
    typed: (event: Event) => void;
    key: (event: KeyboardEvent) => void;
    leave: () => void;
}
//# sourceMappingURL=canon-number-field.d.ts.map