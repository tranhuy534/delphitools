/** CanonDetentWheel's feel; positions are in rows, speeds in rows per second. */
export declare const detent: {
    /** 1/s, exponential decay of a fling. */
    readonly friction: 4.5;
    /** Share of the pointer's speed a release keeps, and its cap. */
    readonly flingCarry: 0.85;
    readonly flingLimit: 36;
    /** Below this speed the nearest row catches the wheel. */
    readonly catchSpeed: 2.5;
    /** Seconds of travel looked ahead when choosing the row to catch. */
    readonly catchLead: 0.12;
    /** Detent spring; about 2 % overshoot. */
    readonly stiffness: 320;
    readonly damping: 28;
    /** Share of a drag that moves the wheel past its ends. */
    readonly rubber: 0.3;
    /** Furthest angle a row is drawn at, radians from the centre. */
    readonly reach: number;
};
export interface DetentMotion {
    position: number;
    velocity: number;
    /** The row a spring is pulling to; undefined while coasting. */
    target?: number;
}
/** Row indices the wheel may rest on, or undefined when it loops. */
export type DetentRange = readonly [number, number] | undefined;
export declare function isSettled(motion: DetentMotion): boolean;
/** One frame of a released wheel: coast under friction, then a spring onto the caught row. */
export declare function advance(motion: DetentMotion, seconds: number, range: DetentRange): DetentMotion;
export declare function wrapped(index: number, count: number): number;
/** The drum's radius and the angle between rows, for a wheel `height` tall. */
export declare function drum(height: number, rowHeight: number): {
    radius: number;
    step: number;
    fitting: number;
};
/** Where a row `offset` rows from the centre is drawn. */
export declare function placement(offset: number, step: number, radius: number): {
    y: number;
    scaleY: number;
    opacity: number;
    focus: number;
};
/** The position that shows `index`, the shorter way round from `position` when the wheel loops. */
export declare function goal(position: number, index: number, count: number, loops: boolean): number;
/** Rows between the centre and a tap `lift` px below it. */
export declare function tappedRows(lift: number, radius: number, step: number): number;
//# sourceMappingURL=detent-wheel.d.ts.map