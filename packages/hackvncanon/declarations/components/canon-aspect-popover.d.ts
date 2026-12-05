import Component from '@glimmer/component';
import { Hold } from '../lib/hold.ts';
import { type CanonPlacement } from '../lib/popover.ts';
import '../styles/tokens.css';
import './canon-popover.css';
import './canon-menu-cell.css';
import './canon-aspect-popover.css';
export interface CanonAspectPreset {
    width: number;
    height: number;
    /** Default `width:height`. */
    label?: string;
}
export interface CanonAspectPopoverSignature {
    Args: {
        width: number;
        height: number;
        onChange?: (width: number, height: number) => void;
        presets?: CanonAspectPreset[];
        /** Largest side; default 9999. */
        max?: number;
        labelledBy?: string;
        label?: string;
        disabled?: boolean;
        /** Default bottom-end. */
        placement?: CanonPlacement;
    };
    Element: HTMLButtonElement;
}
/** `16:9` for 1920 by 1080; sides that are not whole numbers stay as given. */
export declare function ratioText(width: number, height: number): string;
export declare function sameRatio(a: {
    width: number;
    height: number;
}, b: {
    width: number;
    height: number;
}): boolean;
/** The largest `width` by `height` rectangle inside a `box` px square. */
export declare function fitRatio(width: number, height: number, box: number): {
    width: number;
    height: number;
};
export declare function shapeOf(width: number, height: number): "Square" | "Landscape" | "Portrait";
/**
 * A menu-cell trigger showing a width by height ratio, which opens a panel
 * to type both sides, swap them or take a preset, over a preview of the
 * shape. Escape or a click outside closes it; focus goes back to the cell.
 */
export default class CanonAspectPopover extends Component<CanonAspectPopoverSignature> {
    id: string;
    valueId: string;
    hold: Hold<[number, number]>;
    get pair(): [number, number];
    get width(): number;
    get height(): number;
    get max(): number;
    get text(): string;
    get shape(): "Square" | "Landscape" | "Portrait";
    get square(): boolean;
    get labelledBy(): string | undefined;
    get previewStyle(): import("@ember/template").TrustedHTML;
    get presetTitles(): string[];
    get presetIndex(): number | null;
    change(width: number, height: number): void;
    setWidth: (width: number) => void;
    setHeight: (height: number) => void;
    swap: () => void;
    pickPreset: (index: number) => void;
    trigger: import("ember-modifier").FunctionBasedModifier<{
        Args: {
            Positional: unknown[];
            Named: import("ember-modifier/-private/signature").EmptyObject;
        };
        Element: HTMLButtonElement;
    }>;
}
//# sourceMappingURL=canon-aspect-popover.d.ts.map