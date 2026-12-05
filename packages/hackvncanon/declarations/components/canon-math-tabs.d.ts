import Component from '@glimmer/component';
import '../styles/tokens.css';
import './canon-math-tabs.css';
export interface CanonMathTabsSignature {
    Args: {
        /** The page position, fractional mid-swipe. */
        progress: number;
        onSelect?: (page: number) => void;
    };
    Element: HTMLDivElement;
}
export declare const lampHeight = 3;
/**
 * The pages' names as maths, each lit in its page's colour as the page comes
 * into view, over a lamp that slides and changes colour with the swipe.
 */
export default class CanonMathTabs extends Component<CanonMathTabsSignature> {
    faces: import("../lib/math/typeset.ts").Box[];
    get progress(): number;
    get tabs(): {
        face: import("../lib/math/typeset.ts").Box;
        index: number;
        name: string;
        selected: boolean;
        style: import("@ember/template").TrustedHTML;
    }[];
    get lampStyle(): import("@ember/template").TrustedHTML;
    select: (index: number) => void | undefined;
}
//# sourceMappingURL=canon-math-tabs.d.ts.map