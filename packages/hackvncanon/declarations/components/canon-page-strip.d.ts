import Component from '@glimmer/component';
import '../styles/tokens.css';
import './canon-page-strip.css';
/** A rectangle in PDF points, origin at the bottom left. */
export interface PageRect {
    x: number;
    y: number;
    width: number;
    height: number;
}
export interface CanonPage {
    /** PDF points. */
    size: {
        width: number;
        height: number;
    };
    /** The part of the page in use, dashed when it is not the whole page; default the whole page. */
    area?: PageRect;
    /** Where the picture is drawn, clipped to `area`; default the whole page. */
    placement?: PageRect;
    /** URL of the picture. */
    picture?: string;
    name?: string;
    /** Sheets stacked behind, up to three, for a page that stands for several. */
    depth?: number;
    /** Clockwise degrees in quarter turns, the picture only. */
    turn?: number;
}
export interface CanonPageMenuItem {
    title: string;
    action: () => void;
    destructive?: boolean;
}
export interface CanonPageStripSignature {
    Args: {
        pages: CanonPage[];
        /** Pages drag to new places, by pointer or Alt and the arrow keys; files drop in. */
        reorders?: boolean;
        /** A page moved; the consumer moves it in `pages`. */
        onMove?: (from: number, to: number) => void;
        /** Files dropped in before `index`, already filtered by `dropTypes`. */
        onDrop?: (index: number, files: File[]) => void;
        /** MIME types taken from outside, `image/*` style; default images. */
        dropTypes?: string[];
        /** Items of the menu a long press or a secondary click opens on a page. */
        menu?: (index: number) => CanonPageMenuItem[] | undefined;
        onSelect?: (index: number) => void;
        /** The lit page. */
        selected?: number;
        /** Shown when there are no pages; default Pages. */
        empty?: string;
        /** Grey sheets with no number or name across the whole strip, hidden from assistive technology: the strip before a file. Shaped as the first page, default A4. */
        blank?: boolean;
    };
    Element: HTMLDivElement;
}
/** Height of a canvas holding the strip. */
export declare const pageStripHeight = 196;
/**
 * Pages to scale in a sideways row, numbered, with an optional name under
 * each: drag to reorder, drop files in, a long-press menu, a tap that lights
 * a page, and sheets stacked behind a page that stands for several.
 */
export default class CanonPageStrip extends Component<CanonPageStripSignature> {
    #private;
    dropAt?: number;
    menuItems: CanonPageMenuItem[];
    get blankSheets(): import("@ember/template").TrustedHTML[];
    get dropTypes(): string[];
    get cells(): {
        page: CanonPage;
        index: number;
        number: number;
        lit: boolean;
        paperStyle: import("@ember/template").TrustedHTML;
        sheets: import("@ember/template").TrustedHTML[];
        clip: import("@ember/template").TrustedHTML;
        pictureStyle: import("@ember/template").TrustedHTML;
        dashed: import("@ember/template").TrustedHTML | undefined;
        label: string;
        dropBefore: boolean;
        dropAfter: boolean;
    }[];
    select: (index: number) => void | undefined;
    onKey: (index: number, event: KeyboardEvent) => void;
    onDragStart: (index: number, event: DragEvent) => void;
    onDragEnd: () => void;
    accepts(event: DragEvent): boolean;
    destination(list: HTMLElement, x: number): number;
    onDragOver: (event: DragEvent) => void;
    onDragLeave: (event: DragEvent) => void;
    onDropFiles: (event: DragEvent) => void;
    openMenu(index: number, x: number, y: number, held: boolean): boolean;
    onContextMenu: (index: number, event: MouseEvent) => void;
    longPress: import("ember-modifier").FunctionBasedModifier<{
        Args: {
            Positional: [number];
            Named: import("ember-modifier/-private/signature").EmptyObject;
        };
        Element: HTMLElement;
    }>;
    cancelPress: () => void;
    choose: (item: CanonPageMenuItem) => void;
    registerMenu: (element: HTMLElement) => void;
    willDestroy(): void;
}
//# sourceMappingURL=canon-page-strip.d.ts.map