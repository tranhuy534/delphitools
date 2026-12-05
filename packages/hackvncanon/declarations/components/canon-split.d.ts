import Component from '@glimmer/component';
import '../styles/tokens.css';
import './canon-page.css';
import './canon-split.css';
export interface CanonSplitSignature {
    Args: {
        /** Never splits: the sections stack at every width, sidebar first. */
        oneColumn?: boolean;
        /** Sidebar width in px beside the main pane, at most 40 % of the split. Default 340. */
        sidebarWidth?: number;
        /** In one column the banner stays at the top and the page scrolls under it. */
        bannerSticks?: boolean;
        /** In one column the main sections come before the sidebar's. */
        mainLeadsStacked?: boolean;
        /** Side by side the panes are equal; a sidebar of one canvas fills its pane. */
        halves?: boolean;
        /** In one column the picture shrinks as the page scrolls, down to this band height in px. */
        collapsesTo?: number;
        /** Beside or above a crease, a halves picture runs into the crease band up to the rule. */
        pictureMeetsCrease?: boolean;
        footerHidden?: boolean;
    };
    Blocks: {
        sidebar: [];
        main: [];
        /** A CanonCanvas across every column, above the panes. */
        banner: [];
        /** A framed strip floating over the bottom of the main pane. */
        footer: [];
        /** Follows the main sections: after them in the main pane, last in one column. Collapses when empty. */
        end: [];
    };
    Element: HTMLDivElement;
}
/** Share of the height a collapsing picture takes before it shrinks. */
export declare const collapseLimit = 0.6;
/**
 * Sidebar beside a main pane. Wide: a fixed sidebar on the leading side.
 * Narrower than 640 px or portrait: one column, sidebar first. On a
 * dual-screen device the panes meet at the crease. Sections that are a
 * CanonCanvas span their column; the rest keep the panel padding. The split
 * fills its parent's height.
 */
export default class CanonSplit extends Component<CanonSplitSignature> {
    get style(): import("@ember/template").TrustedHTML | undefined;
}
//# sourceMappingURL=canon-split.d.ts.map