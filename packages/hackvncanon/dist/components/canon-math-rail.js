import "./canon-math-rail.css"
import Component from '@glimmer/component';
import { fn } from '@ember/helper';
import { htmlSafe } from '@ember/template';
import { tracked } from '@glimmer/tracking';
import { modifier } from 'ember-modifier';
import CanonButton from './canon-button.js';
import { capture } from '../lib/motion.js';
import '../tokens-a16WLreD.js';
import { precompileTemplate } from '@ember/template-compilation';
import { setComponentTemplate } from '@ember/component';
import templateOnly from '@ember/component/template-only';
import { g, i } from 'decorator-transforms/runtime-esm';

;

const railHeights = {
  regular: 44,
  short: 38
};
/** Sideways drag, in px, per caret place. */
const stride = 16;
const arrowWidth = 50;
const chevron = d => setComponentTemplate(precompileTemplate("<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d={{d}} /></svg>", {
  strictMode: true,
  scope: () => ({
    d
  })
}), templateOnly());
const arrows = [{
  key: {
    kind: 'left'
  },
  label: 'Left',
  icon: chevron('m15 18-6-6 6-6')
}, {
  key: {
    kind: 'up'
  },
  label: 'Up',
  icon: chevron('m18 15-6-6-6 6')
}, {
  key: {
    kind: 'down'
  },
  label: 'Down',
  icon: chevron('m6 9 6 6 6-6')
}, {
  key: {
    kind: 'right'
  },
  label: 'Right',
  icon: chevron('m9 18 6-6-6-6')
}];
/**
 * The caret's controls, under the expression: ribs that slide with a
 * sideways drag, one caret place per stride, then the four arrow keys.
 */
class CanonMathRail extends Component {
  static {
    g(this.prototype, "phase", [tracked], function () {
      return 0;
    });
  }
  #phase = (i(this, "phase"), void 0);
  get style() {
    return htmlSafe(`--canon-math-rail-height: ${this.args.short ? railHeights.short : railHeights.regular}px; --canon-math-arrow-width: ${arrowWidth}px`);
  }
  get ribStyle() {
    return htmlSafe(`--canon-math-rail-phase: ${this.phase}px`);
  }
  step = key => this.args.onStep?.(key) ?? false;
  drag = modifier(ribs => {
    let last = 0;
    let stepped = 0;
    let start;
    const down = event => {
      if (event.button !== 0) return;
      event.stopPropagation();
      capture(ribs, event.pointerId);
      start = event.clientX;
      last = 0;
      stepped = 0;
    };
    const move = event => {
      if (start === undefined) return;
      const x = event.clientX - start;
      this.phase += x - last;
      last = x;
      while (x - stepped > stride) {
        stepped += stride;
        this.step({
          kind: 'right'
        });
      }
      while (x - stepped < -stride) {
        stepped -= stride;
        this.step({
          kind: 'left'
        });
      }
    };
    const up = () => start = undefined;
    ribs.addEventListener('pointerdown', down);
    ribs.addEventListener('pointermove', move);
    ribs.addEventListener('pointerup', up);
    ribs.addEventListener('pointercancel', up);
    return () => {
      ribs.removeEventListener('pointerdown', down);
      ribs.removeEventListener('pointermove', move);
      ribs.removeEventListener('pointerup', up);
      ribs.removeEventListener('pointercancel', up);
    };
  });
  static {
    setComponentTemplate(precompileTemplate("<div class=\"canon-math-rail\" style={{this.style}} ...attributes>\n\t<div class=\"canon-math-rail-ribs\" style={{this.ribStyle}} aria-hidden=\"true\" {{this.drag}}></div>\n\t{{#each arrows as |arrow|}}\n\t\t<CanonButton @kind=\"cell\" @icon={{arrow.icon}} @label={{arrow.label}} @repeats={{true}} @onClick={{fn this.step arrow.key}} />\n\t{{/each}}\n</div>", {
      strictMode: true,
      scope: () => ({
        arrows,
        CanonButton,
        fn
      })
    }), this);
  }
}

export { arrowWidth, CanonMathRail as default, railHeights, stride };
//# sourceMappingURL=canon-math-rail.js.map
