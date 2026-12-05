/**
 * A control's own pick, for a consumer that does not feed it back: it shows
 * until one of the args it was made over changes, to any value, so an undo
 * back to the replaced value shows that value and the same pick sends again.
 */
export declare class Hold<T> {
    #private;
    current?: {
        value: T;
    };
    /** The pick, unless an arg in `basis` changed since the last read. */
    read(...basis: unknown[]): T | undefined;
    set(value: T): void;
}
//# sourceMappingURL=hold.d.ts.map