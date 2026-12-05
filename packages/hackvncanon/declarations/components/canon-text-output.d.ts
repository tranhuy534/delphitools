import Component from '@glimmer/component';
import type CanonToastService from '../services/canon-toast.ts';
import '../styles/tokens.css';
import './canon-text-output.css';
export interface CanonTextOutputSignature {
    Args: {
        text: string;
        heading: string;
        /** Name of the file Share hands over. */
        fileName: string;
        /** The output is still to come; the empty row stays away. */
        busy?: boolean;
        /** Shown when the output is blank; default None. */
        empty?: string;
    };
    Blocks: {
        /** The output with its marks, shown in place of `text`. */
        default: [];
        /** Rows between the text and the actions. */
        extra: [];
    };
    Element: HTMLDivElement;
}
/** Hands a text file to the system share sheet, or downloads it where there is none. */
export declare function shareText(text: string, fileName: string): Promise<void>;
/** The output block of a text tool: a heading, the converted text, and Share beside Copy. */
export default class CanonTextOutput extends Component<CanonTextOutputSignature> {
    toast: CanonToastService;
    get blank(): boolean;
    copy: () => void;
    share: () => Promise<void>;
}
//# sourceMappingURL=canon-text-output.d.ts.map