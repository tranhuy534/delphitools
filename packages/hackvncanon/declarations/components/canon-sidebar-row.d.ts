import Component from '@glimmer/component';
import type { ComponentLike } from '@glint/template';
import '../styles/tokens.css';
import './canon-sidebar-row.css';
/** neutral: no state. off: disabled module. on and warning light the leading edge. */
export type CanonSidebarLight = 'neutral' | 'off' | 'on' | 'warning';
export interface CanonSidebarRowSignature {
    Args: {
        title: string;
        /** Rendered in the 44 px icon cell; the consumer supplies it. */
        icon?: ComponentLike;
        /** Default neutral. */
        light?: CanonSidebarLight;
        /** The current page: filled in primary, `aria-current="page"`. */
        selected?: boolean;
        /** Makes the row a link; without it the row is a button. */
        href?: string;
        onClick?: (event: MouseEvent) => void;
    };
    Element: HTMLAnchorElement | HTMLButtonElement;
}
/** One navigation row of a CanonSidebar: an icon cell and a title cell (SidebarRow). */
export default class CanonSidebarRow extends Component<CanonSidebarRowSignature> {
    get light(): CanonSidebarLight;
    get current(): "page" | undefined;
    click: (event: MouseEvent) => void | undefined;
}
//# sourceMappingURL=canon-sidebar-row.d.ts.map