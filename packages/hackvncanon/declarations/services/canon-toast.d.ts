import Service from '@ember/service';
/**
 * Drives the one CanonToast outlet: a short "Copied" note with the copied
 * value, near the bottom of the column the last pointer went down in.
 * `copy` is CanonCopyFeedback.copy: every tapped value copy confirms with
 * the toast and nothing else.
 */
export default class CanonToastService extends Service {
    #private;
    detail?: string;
    visible: boolean;
    /** Counts shows, so the outlet can tell a repeat from a first show. */
    shown: number;
    lastPointer?: {
        x: number;
        y: number;
        target: Element | null;
    };
    constructor(...args: ConstructorParameters<typeof Service>);
    /** Shows the toast; the detail appears when it is one short line. */
    show(detail?: string): void;
    /** Copies `text` and confirms with the toast. Nothing shows if the write fails. */
    copy(text: string): Promise<void>;
    write(text: string): Promise<void>;
    willDestroy(): void;
}
declare module '@ember/service' {
    interface Registry {
        'canon-toast': CanonToastService;
    }
}
//# sourceMappingURL=canon-toast.d.ts.map