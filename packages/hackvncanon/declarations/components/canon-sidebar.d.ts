import type { TOC } from '@ember/component/template-only';
import '../styles/tokens.css';
import './canon-sidebar.css';
export interface CanonSidebarSignature {
    Args: {
        /**
         * true: the icon rail. false: full width at every size. Unset: the rail
         * inside a `canon-window` container narrower than 640 px.
         */
        collapsed?: boolean;
        /** 32 px rows at subheadline size, for dense navigation. */
        compact?: boolean;
    };
    Blocks: {
        /** A picture above the rows that does not scroll with them. */
        hero: [];
        /** CanonSidebarRows, and CanonHeadings between groups. */
        default: [];
    };
    Element: HTMLElement;
}
/**
 * The window's navigation column (Sidebar): 240 px of 44 px rows on the
 * muted background, the gaps between rows and cells showing the border
 * colour, a frame-width rule on the trailing edge.
 */
declare const CanonSidebar: TOC<CanonSidebarSignature>;
export default CanonSidebar;
//# sourceMappingURL=canon-sidebar.d.ts.map