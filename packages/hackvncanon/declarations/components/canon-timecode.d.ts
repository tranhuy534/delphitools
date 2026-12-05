import Component from '@glimmer/component';
import '../styles/tokens.css';
import './canon-timecode.css';
export interface CanonTimecodeSignature {
    Args: {
        /** Seconds to show; none shows hyphens. Ignored when `text` is set. */
        seconds?: number | null;
        /**
         * A timecode already formatted. One without digits, or null, shows
         * hyphens in the shape of the last one.
         */
        text?: string | null;
        /** Replaces minutes, seconds and hundredths, for SMPTE timecode. */
        format?: (seconds: number) => string;
        /** Font size in px; default 44. */
        size?: number;
        /** CSS colour of the halo that keeps the digits clear of what runs under them; default the muted colour. */
        halo?: string;
        /** What the counter measures, for assistive technology. */
        label?: string;
    };
    Element: HTMLSpanElement;
}
/**
 * FluoWrite's full stop is 8.2 units wide against the colon's 21.8, and the
 * digits have no side bearing; padding either side seats it in a slot a
 * little wider than a colon's.
 */
export declare const stopPadding: number;
/**
 * Counter in the segment font, for the corner of a waveform band. Leading
 * zeros that carry no value are dimmed.
 */
export default class CanonTimecode extends Component<CanonTimecodeSignature> {
    #private;
    get display(): {
        shape: string;
        blank: boolean;
    };
    get runs(): import("../lib/timecode.ts").TimecodeRun[];
    get spoken(): string | undefined;
    get style(): import("@ember/template").TrustedHTML;
}
//# sourceMappingURL=canon-timecode.d.ts.map