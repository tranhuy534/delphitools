import Component from '@glimmer/component';
import '../styles/tokens.css';
import './canon-window.css';
export interface CanonWindowSignature {
    Args: {
        title?: string;
        /** Any of the three shows all three controls; one without a callback is disabled. */
        onClose?: () => void;
        onMinimise?: () => void;
        onZoom?: () => void;
        /** Draws the 2 px tool frame around the window. */
        framed?: boolean;
    };
    Blocks: {
        /** Trailing controls in the title bar. */
        toolbar: [];
        /** A strip under the title bar. */
        menubar: [];
        /** A CanonSidebar; it collapses to its rail when the body is narrower than 640 px. */
        sidebar: [];
        /** The detail: a CanonPage or CanonSplit fills it. */
        main: [];
    };
    Element: HTMLElement;
}
/**
 * Desktop-style window chrome (MainWindow): a title bar, an optional menu
 * bar, then the sidebar beside the detail. Fills its container.
 */
export default class CanonWindow extends Component<CanonWindowSignature> {
    titleId: string;
    get labelledBy(): string | undefined;
    get controls(): boolean;
    close: () => void | undefined;
    minimise: () => void | undefined;
    zoom: () => void | undefined;
}
//# sourceMappingURL=canon-window.d.ts.map