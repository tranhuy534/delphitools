/** One run of the counter: dimmed leading zeros, digits, or a kerned full stop. */
export interface TimecodeRun {
    text: string;
    dim: boolean;
    stop: boolean;
}
/** MM:SS.hh, minutes capped at 99. */
export declare function hundredths(seconds: number): string;
/**
 * The counter's text split into runs. A blank counter shows hyphens in the
 * shape of `shape`, all dimmed; otherwise leading zeros that carry no value are dimmed,
 * the last four characters never. The segment font has no semicolon, so a
 * drop-frame separator shows as a full stop.
 */
export declare function timecodeRuns(shape: string, blank: boolean): TimecodeRun[];
/** Whether a formatted timecode has any digit to show. */
export declare function hasDigits(text: string | null | undefined): boolean;
//# sourceMappingURL=timecode.d.ts.map