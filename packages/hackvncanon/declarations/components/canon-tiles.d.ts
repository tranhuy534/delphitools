import Component from '@glimmer/component';
import '../styles/tokens.css';
import './canon-tiles.css';
export interface CanonTile {
    label: string;
    value: string;
    /** Share of a level bar along the tile's bottom edge, 0 to 1; none draws no bar. */
    level?: number;
}
export interface CanonTilesSignature {
    Args: {
        items: CanonTile[];
    };
    Element: HTMLDivElement;
}
/** Least width of a tile; the grid never goes below two columns. */
export declare const tileWidth = 168;
/**
 * Read-only values as a hairline grid of tiles, label over value. As many
 * columns as fit; a short last row stretches its last tile.
 */
export default class CanonTiles extends Component<CanonTilesSignature> {
    columns: number;
    measure: import("ember-modifier").FunctionBasedModifier<{
        Args: {
            Positional: unknown[];
            Named: import("ember-modifier/-private/signature").EmptyObject;
        };
        Element: HTMLElement;
    }>;
}
//# sourceMappingURL=canon-tiles.d.ts.map