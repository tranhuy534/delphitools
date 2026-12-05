import { type Key } from './expression.ts';
import { Box, type Metrics } from './typeset.ts';
/**
 * Key colours by family, from the Braun ET66: cream digit keys, dark umber
 * operator keys and one yellow key, Done. The tinted families keep their
 * colour on every page.
 */
export type Family = 'digit' | 'operation' | 'structure' | 'calculus' | 'letter' | 'clear' | 'done';
/** The family a key belongs to wherever it appears, for keys placed outside the keypad. */
export declare function familyOf(key: Key): Family;
export interface Spec {
    key: Key;
    family: Family;
    /** Column, row, and width and height in cells. */
    x: number;
    y: number;
    w: number;
    h: number;
    scale: number;
    /** A submenu key: its label, and the keys it offers. */
    menu?: {
        title: string;
        keys: Key[];
    };
}
export declare const columns = 6;
export declare const rows = 4;
/** Key height, and the height on a short screen. */
export declare const keyHeights: {
    regular: number;
    short: number;
};
export declare const tabHeights: {
    regular: number;
    short: number;
};
/** Label size as a share of the key height. */
export declare const labelShare = 0.44;
/** Label scale for names and function keys, so a row of names shares one size. */
export declare const nameScale = 0.82;
/** Label scale for a submenu key's title. */
export declare const menuScale = 0.72;
/** Width of the spine column (delete, clear, Done), in page columns. */
export declare const spineWeight = 1.15;
/** Page spring: seconds per swing and damping ratio. */
export declare const glideSpring: {
    response: number;
    damping: number;
};
/** Seconds before a slot key typed on a later page returns to the numbers. */
export declare const returnDelay = 0.22;
export declare function keypadHeight(short: boolean): number;
/** Letters offered, the variable first. */
export declare function letters(variable: string): string[];
/** The four pages. `x`, `y`, `w` and `h` place a key on the page's six by four grid. */
export declare function pages(variable: string): Spec[][];
/** A key's one label at `size`: its symbol or its name, with letters where the key opens slots. */
export declare function label(key: Key, variable: string, size: number, metrics: Metrics): Box;
/** What a screen reader reads for a key. */
export declare function spoken(key: Key, variable: string): string;
/** The key a physical keyboard's `KeyboardEvent.key` types: digits, signs, letters, arrows and Backspace. */
export declare function keyForKeyboard(name: string): Key | undefined;
//# sourceMappingURL=keypad.d.ts.map