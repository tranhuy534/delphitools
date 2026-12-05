import "./canon-image-compare.css"
import Component from '@glimmer/component';
import { tracked } from '@glimmer/tracking';
import { on } from '@ember/modifier';
import { htmlSafe } from '@ember/template';
import { springEasing, compareSpring } from '../lib/motion.js';
import sidewaysPan from '../modifiers/canon-sideways-pan.js';
import '../tokens-a16WLreD.js';
import { ArrowLeftRight } from 'lucide-static';
import CanonIcon from './canon-icon.js';
import { precompileTemplate } from '@ember/template-compilation';
import { setComponentTemplate } from '@ember/component';
import templateOnly from '@ember/component/template-only';
import { g, i } from 'decorator-transforms/runtime-esm';

;

const tapEasing = springEasing(compareSpring.damping);
const nudge = 0.1;
const Grip = setComponentTemplate(precompileTemplate("<CanonIcon @svg={{arrowLeftRight}} />", {
  strictMode: true,
  scope: () => ({
    CanonIcon,
    arrowLeftRight: ArrowLeftRight
  })
}), templateOnly());
/**
 * One picture, the original on the leading side of a draggable divider and
 * the result on the other; a tap moves the divider. To assistive technology
 * it is a slider.
 */
class CanonImageCompare extends Component {
  static {
    g(this.prototype, "split", [tracked], function () {
      return 0.5;
    });
  }
  #split = (i(this, "split"), void 0);
  /** Share of the width that shows the original. */
  static {
    g(this.prototype, "springs", [tracked], function () {
      return false;
    });
  }
  #springs = (i(this, "springs"), void 0);
  #dragged = false;
  get comparing() {
    return Boolean(this.args.before && this.args.after);
  }
  get beforeTitle() {
    return this.args.beforeTitle ?? 'Before';
  }
  get afterTitle() {
    return this.args.afterTitle ?? 'After';
  }
  get percent() {
    return Math.round(this.split * 100);
  }
  get style() {
    const parts = [`--canon-compare-split: ${this.split}`];
    if (this.springs) parts.push(`--canon-compare-transition: ${compareSpring.ms}ms ${tapEasing}`);
    return htmlSafe(parts.join('; '));
  }
  move(element, clientX, springs) {
    const box = element.getBoundingClientRect();
    if (box.width <= 0 || !this.comparing) return;
    let share = (clientX - box.left) / box.width;
    if (getComputedStyle(element).direction === 'rtl') share = 1 - share;
    this.springs = springs && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.split = Math.min(Math.max(share, 0), 1);
  }
  onBegin = () => {
    this.#dragged = true;
  };
  onMove = event => {
    this.move(event.currentTarget, event.clientX, false);
  };
  onClick = event => {
    if (this.#dragged) {
      this.#dragged = false;
      return;
    }
    this.move(event.currentTarget, event.clientX, true);
  };
  onKey = event => {
    if (!this.comparing) return;
    const element = event.currentTarget;
    const sign = getComputedStyle(element).direction === 'rtl' ? -1 : 1;
    const steps = {
      ArrowRight: nudge * sign,
      ArrowLeft: -nudge * sign,
      ArrowUp: nudge,
      ArrowDown: -nudge,
      Home: -1,
      End: 1
    };
    const step = steps[event.key];
    if (step === undefined) return;
    event.preventDefault();
    this.springs = false;
    this.split = Math.min(Math.max(this.split + step, 0), 1);
  };
  static {
    setComponentTemplate(precompileTemplate("{{!-- template-lint-disable no-invalid-interactive --}}\n<div class=\"canon-image-compare\n\t\t{{if this.comparing \"canon-image-compare--comparing\"}}\n\t\t{{if @failed \"canon-image-compare--failed\"}}\" style={{this.style}} role={{if this.comparing \"slider\"}} tabindex={{if this.comparing \"0\"}} aria-label=\"{{this.beforeTitle}}, {{this.afterTitle}}\" aria-valuemin={{if this.comparing \"0\"}} aria-valuemax={{if this.comparing \"100\"}} aria-valuenow={{if this.comparing this.percent}} aria-valuetext={{if this.comparing (percentText this.percent)}} {{sidewaysPan onBegin=this.onBegin onMove=this.onMove}} {{on \"click\" this.onClick}} {{on \"keydown\" this.onKey}} ...attributes>\n\t{{#if @before}}\n\t\t<img class=\"canon-image-compare-before\" src={{@before}} alt draggable=\"false\" />\n\t{{/if}}\n\t{{#if this.comparing}}\n\t\t<div class=\"canon-image-compare-after\">\n\t\t\t<img src={{@after}} alt draggable=\"false\" />\n\t\t</div>\n\t\t<div class=\"canon-image-compare-divider\"></div>\n\t\t<div class=\"canon-image-compare-grip\"><Grip /></div>\n\t\t<span class=\"canon-image-compare-tag canon-image-compare-tag--before\">{{this.beforeTitle}}</span>\n\t\t<span class=\"canon-image-compare-tag canon-image-compare-tag--after\">{{this.afterTitle}}</span>\n\t{{/if}}\n\t{{#if @failed}}\n\t\t<p class=\"canon-image-compare-failure\" role=\"status\">{{@failure}}</p>\n\t{{/if}}\n</div>", {
      strictMode: true,
      scope: () => ({
        percentText,
        sidewaysPan,
        on,
        Grip
      })
    }), this);
  }
}
function percentText(percent) {
  return `${percent}%`;
}

export { CanonImageCompare as default };
//# sourceMappingURL=canon-image-compare.js.map
