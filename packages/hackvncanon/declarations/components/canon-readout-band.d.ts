import Component from '@glimmer/component';
import { type CanonLamp } from './canon-lamps';
import '../styles/tokens.css';
import './canon-readout-band.css';
/** What a readout band shows of a player. */
export interface CanonTransport {
    playhead?: number | null;
    playing?: boolean;
    /** Parked at `playhead`. */
    paused?: boolean;
    /** Capturing, for a record lamp. */
    recording?: boolean;
    looping?: boolean;
    /** Count of wraps; a change blinks the loop lamp. */
    loops?: number;
}
export interface CanonReadoutBandSignature {
    Args: {
        transport: CanonTransport;
        /** Seconds the counter shows without a playhead; none shows hyphens. */
        idle?: number | null;
        /**
         * over: counter and lamps sit over the strip's bottom corners, a waveform
         * reads through them. below: they get a row of their own under the strip,
         * a filmstrip's frames stay clear.
         */
        readout?: 'over' | 'below';
        /** Which lamps the band has; every one is always present. */
        lamps?: readonly CanonLamp[];
        /** See CanonTimecode's `format`. */
        format?: (seconds: number) => string;
    };
    /** The picture of the whole file: a waveform, a filmstrip. Yields the playhead. */
    Blocks: {
        default: [playhead: number | null | undefined];
    };
    Element: HTMLDivElement;
}
/** Height of the row under the strip in `below`. */
export declare const readoutRow = 44;
/** The band's height for a strip of a given height, in `below`. */
export declare function readoutBandHeight(strip: number): number;
/** A strip of the whole file under a counter and transport lamps: the banner of a media tool. */
export default class CanonReadoutBand extends Component<CanonReadoutBandSignature> {
    get readout(): "over" | "below";
    get lit(): CanonLamp[];
    get flashes(): {
        loop: number;
    };
    get seconds(): number | null | undefined;
    get label(): "Length" | "Position";
}
//# sourceMappingURL=canon-readout-band.d.ts.map