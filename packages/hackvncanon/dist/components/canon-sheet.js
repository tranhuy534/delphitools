import "./canon-sheet.css"
import CanonDialog from './canon-dialog.js';
import '../tokens-a16WLreD.js';

;

const offsets = {
  top: 'translateY(-100%)',
  bottom: 'translateY(100%)',
  start: 'translateX(-100%)',
  end: 'translateX(100%)'
};
/**
 * CanonDialog anchored to an edge of the window, sliding in from it: the
 * iOS sheet at the bottom, a side panel at start or end.
 */
class CanonSheet extends CanonDialog {
  get edge() {
    return this.args.edge ?? 'bottom';
  }
  get classNames() {
    return `canon-dialog canon-sheet canon-sheet--${this.edge}`;
  }
  keyframes() {
    let edge = this.edge;
    const rtl = this.element && getComputedStyle(this.element).direction === 'rtl';
    if (rtl) edge = edge === 'start' ? 'end' : edge === 'end' ? 'start' : edge;
    return [{
      transform: offsets[edge]
    }, {
      transform: 'none'
    }];
  }
}

export { CanonSheet as default };
//# sourceMappingURL=canon-sheet.js.map
