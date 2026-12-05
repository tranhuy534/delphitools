import Component from '@glimmer/component';
import type { ComponentLike } from '@glint/template';
import '../styles/tokens.css';
import './canon-drop-zone.css';
export interface CanonDropZoneSignature {
    Args: {
        /** Shown in the drop target under the icon. */
        prompt: string;
        /** Default a picture. */
        icon?: ComponentLike;
        /** As the file input's accept attribute; default image/*. Empty takes any file. */
        accept?: string;
        multiple?: boolean;
        /** Shows Paste, which reads images from the clipboard; default true. */
        paste?: boolean;
        /** Decoded images, EXIF orientation applied, with their file names less the extension; no names after a paste. */
        onImages?: (images: ImageBitmap[], names: string[]) => void;
        /** The files themselves, when `onImages` is not set. */
        onFiles?: (files: File[]) => void;
    };
    Element: HTMLDivElement;
}
/**
 * Import area: a drop target over a flush bar of sources. Pasting while
 * focus is inside it imports too.
 */
export default class CanonDropZone extends Component<CanonDropZoneSignature> {
    #private;
    over: boolean;
    input?: HTMLInputElement;
    get accept(): string;
    get showsPaste(): boolean;
    keep: import("ember-modifier").FunctionBasedModifier<{
        Args: {
            Positional: unknown[];
            Named: import("ember-modifier/-private/signature").EmptyObject;
        };
        Element: HTMLInputElement;
    }>;
    chooseFiles: () => void | undefined;
    picked: (event: Event) => void;
    pasteImages: () => Promise<void>;
    pasted: (event: ClipboardEvent) => void;
    enter: (event: DragEvent) => void;
    hover: (event: DragEvent) => void;
    leave: () => void;
    drop: (event: DragEvent) => void;
    deliver(all: File[], pasted: boolean): Promise<void>;
}
//# sourceMappingURL=canon-drop-zone.d.ts.map