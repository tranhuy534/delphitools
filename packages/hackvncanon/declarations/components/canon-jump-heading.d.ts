import Component from '@glimmer/component';
import { type CanonJumpSection } from './canon-jump-grid';
import '../styles/tokens.css';
import './canon-heading.css';
import './canon-jump-heading.css';
export interface CanonJumpHeadingSignature {
    Args: {
        text: string;
        /** Under the group's title in the jump grid: its item count. */
        detail?: string;
    };
    Element: HTMLHeadingElement;
}
/**
 * A CanonHeading with a chevron that opens a CanonJumpGrid of every jump
 * heading in the same scrolling box, lit at the group in view; a pick
 * scrolls that heading to the top and focuses it.
 */
export default class CanonJumpHeading extends Component<CanonJumpHeadingSignature> {
    sections?: CanonJumpSection[];
    current: number;
    headings: HTMLElement[];
    show: (event: MouseEvent) => void;
    closed: () => void;
    pick: (index: number) => void;
}
//# sourceMappingURL=canon-jump-heading.d.ts.map