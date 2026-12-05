import "./canon-math-key.css"
import Component from '@glimmer/component';
import { on } from '@ember/modifier';
import { action } from '@ember/object';
import { modifier } from 'ember-modifier';
import press from '../modifiers/canon-press.js';
import { repeatTiming } from './canon-button.js';
import CanonMathView from './canon-math-view.js';
import { familyOf, keyHeights, labelShare, label, spoken } from '../lib/math/keypad.js';
import { canvasMetrics } from '../lib/math/measure.js';
import '../tokens-a16WLreD.js';
import { ChevronUp } from 'lucide-static';
import CanonIcon from './canon-icon.js';
import { precompileTemplate } from '@ember/template-compilation';
import { setComponentTemplate } from '@ember/component';
import templateOnly from '@ember/component/template-only';
import { n } from 'decorator-transforms/runtime-esm';

;

/** Travel in px that turns a press into a drag. */const slop = 10;
const Chevron = setComponentTemplate(precompileTemplate("<span class=\"canon-math-key-chevron\"><CanonIcon @svg={{chevronUp}} /></span>", {
  strictMode: true,
  scope: () => ({
    CanonIcon,
    chevronUp: ChevronUp
  })
}), templateOnly());
/**
 * One key: a flush cell in its family's colours with one label, set large
 * and centred (CanonMathKeyView). A tap does one thing; a drag past the slop
 * does nothing. Outside the keypad it is the insert cell
 * (`CanonMathKeypad.cell`).
 */
class CanonMathKey extends Component {
  #start;
  #moved = false;
  #held = false;
  #didRepeat = false;
  #timer;
  get family() {
    return this.args.family ?? (this.args.key ? familyOf(this.args.key) : 'digit');
  }
  get face() {
    if (this.args.face) return this.args.face;
    if (!this.args.key) return undefined;
    const size = this.args.size ?? Math.round(keyHeights.regular * labelShare);
    return label(this.args.key, this.args.variable ?? 'x', size * (this.args.scale ?? 1), canvasMetrics);
  }
  get label() {
    return this.args.label ?? (this.args.key ? spoken(this.args.key, this.args.variable ?? 'x') : undefined);
  }
  click() {
    if (this.#moved || this.#didRepeat) {
      this.#didRepeat = false;
      return;
    }
    this.args.onClick?.();
  }
  static {
    n(this.prototype, "click", [action]);
  }
  stroke = modifier(button => {
    const down = event => {
      this.#start = {
        x: event.clientX,
        y: event.clientY
      };
      this.#moved = false;
      this.#didRepeat = false;
      if (!this.args.repeats || event.button !== 0) return;
      this.#held = true;
      this.#schedule(repeatTiming.delay, 0);
    };
    const move = event => {
      if (!this.#start || this.#moved) return;
      const travel = Math.hypot(event.clientX - this.#start.x, event.clientY - this.#start.y);
      if (travel > slop && !this.#didRepeat) {
        this.#moved = true;
        this.#letGo();
      }
    };
    const up = () => this.#letGo();
    const ends = ['pointerup', 'pointercancel', 'lostpointercapture'];
    button.addEventListener('pointerdown', down);
    button.addEventListener('pointermove', move);
    ends.forEach(type => button.addEventListener(type, up));
    return () => {
      this.#letGo();
      button.removeEventListener('pointerdown', down);
      button.removeEventListener('pointermove', move);
      ends.forEach(type => button.removeEventListener(type, up));
    };
  });
  #letGo() {
    this.#held = false;
    window.clearTimeout(this.#timer);
  }
  #schedule(seconds, count) {
    window.clearTimeout(this.#timer);
    this.#timer = window.setTimeout(() => {
      if (!this.#held) return;
      this.#didRepeat = true;
      this.args.onClick?.();
      this.#schedule(count < 10 ? repeatTiming.interval : repeatTiming.fast, count + 1);
    }, seconds * 1000);
  }
  willDestroy() {
    super.willDestroy();
    window.clearTimeout(this.#timer);
  }
  static {
    setComponentTemplate(precompileTemplate("<button type=\"button\" class=\"canon-math-key canon-math-key--{{this.family}}\" aria-label={{this.label}} aria-haspopup={{if @menu \"true\"}} {{press}} {{this.stroke}} {{on \"click\" this.click}} ...attributes>\n\t<span class=\"canon-math-key-face\">\n\t\t{{#if (has-block)}}\n\t\t\t{{yield}}\n\t\t{{else if this.face}}\n\t\t\t<CanonMathView @box={{this.face}} @mono={{true}} aria-hidden=\"true\" />\n\t\t{{/if}}\n\t\t{{#if @menu}}<Chevron />{{/if}}\n\t</span>\n</button>", {
      strictMode: true,
      scope: () => ({
        press,
        on,
        CanonMathView,
        Chevron
      })
    }), this);
  }
}

export { CanonMathKey as default, slop };
//# sourceMappingURL=canon-math-key.js.map
