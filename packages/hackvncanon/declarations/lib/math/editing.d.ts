import type { Expression, Key, Row } from './expression.ts';
/** An expression being edited, as tracked state shared by the editor, the keypad and the rail. */
export declare class MathEditing {
    expression: Expression;
    onChange?: ((text: string) => void) | undefined;
    version: number;
    /** The next layout morphs: true after a key, false after the caret is placed by pointer. */
    animates: boolean;
    constructor(expression: Expression, onChange?: ((text: string) => void) | undefined);
    /** False when the key changed neither the text nor the caret. */
    apply: (key: Key) => boolean;
    moveCaret(row: Row, index: number): void;
}
//# sourceMappingURL=editing.d.ts.map