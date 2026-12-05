export interface LoupeFrame {
    x: number;
    y: number;
    width: number;
    height: number;
}
/** Which side of the point a loupe sits on. */
export interface LoupeSides {
    left: boolean;
    above: boolean;
}
/**
 * Where a loupe of `side` goes near `centre` in a view of `size`: up and to
 * the left, `gap` away, turned to the other side where it would come within
 * 8 px of the edge or above `top`, then kept inside. `sides` keeps the side
 * it was on, so a dragged loupe does not jump.
 */
export declare function frame(centre: {
    x: number;
    y: number;
}, side: number, gap: number, size: {
    width: number;
    height: number;
}, top: number, sides?: LoupeSides): LoupeFrame;
//# sourceMappingURL=loupe.d.ts.map