import Component from '@glimmer/component';
import '../styles/tokens.css';
import './canon-file-cell.css';
export interface CanonFileCellSignature {
    Args: {
        /** As the file input's accept attribute; empty takes any file. */
        accept?: string;
        labelledBy?: string;
        disabled?: boolean;
        onChange?: (file: File) => void;
    };
    Element: HTMLDivElement;
}
/** File name beside a Choose cell. */
export default class CanonFileCell extends Component<CanonFileCellSignature> {
    file?: File;
    input?: HTMLInputElement;
    get parts(): [string, string] | undefined;
    get head(): string | undefined;
    get tail(): string | undefined;
    keep: import("ember-modifier").FunctionBasedModifier<{
        Args: {
            Positional: unknown[];
            Named: import("ember-modifier/-private/signature").EmptyObject;
        };
        Element: HTMLInputElement;
    }>;
    choose: () => void | undefined;
    picked: (event: Event) => void;
}
//# sourceMappingURL=canon-file-cell.d.ts.map