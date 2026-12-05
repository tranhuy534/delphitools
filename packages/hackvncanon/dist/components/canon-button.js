import "./canon-button.css"
import Component from '@glimmer/component';
import { tracked } from '@glimmer/tracking';
import { on } from '@ember/modifier';
import { action } from '@ember/object';
import { modifier } from 'ember-modifier';
import press from '../modifiers/canon-press.js';
import '../tokens-a16WLreD.js';
import { Check as Check$1 } from 'lucide-static';
import CanonIcon from './canon-icon.js';
import { precompileTemplate } from '@ember/template-compilation';
import { setComponentTemplate } from '@ember/component';
import templateOnly from '@ember/component/template-only';
import { g, i, n } from 'decorator-transforms/runtime-esm';

;

/** Seconds before a held button repeats, between repeats, and between repeats after ten. */const repeatTiming = {
  delay: 0.4,
  interval: 0.09,
  fast: 0.04
};
const flashSeconds = 1.5;
const Check = setComponentTemplate(precompileTemplate("<CanonIcon @svg={{check}} />", {
  strictMode: true,
  scope: () => ({
    CanonIcon,
    check: Check$1
  })
}), templateOnly());
class CanonButton extends Component {
  static {
    g(this.prototype, "flashing", [tracked], function () {
      return false;
    });
  }
  #flashing = (i(this, "flashing"), void 0);
  #flashTimer;
  #holdTimer;
  #held = false;
  #didRepeat = false;
  get kind() {
    return this.args.kind ?? 'secondary';
  }
  get text() {
    return this.flashing ? 'Copied' : this.args.text ?? '';
  }
  get icon() {
    return this.flashing ? Check : this.args.icon;
  }
  get oversized() {
    return this.args.iconStyle === 'oversized' && this.icon !== undefined;
  }
  get filled() {
    return this.kind === 'primary' || this.args.selected === true && (this.kind === 'segment' || this.kind === 'secondary');
  }
  /** A grid drops the title of a filling button with a symbol when it does not fit. */
  get fits() {
    return (this.kind === 'primary' || this.kind === 'secondary') && this.text !== '' && this.icon !== undefined && !this.oversized;
  }
  get label() {
    if (this.icon === undefined) return undefined;
    return this.args.label ?? (this.text || undefined);
  }
  click() {
    if (this.#didRepeat) {
      this.#didRepeat = false;
      return;
    }
    this.args.onClick?.();
    if (this.args.flashesCopied) this.flash();
  }
  static {
    n(this.prototype, "click", [action]);
  }
  flash() {
    this.flashing = true;
    window.clearTimeout(this.#flashTimer);
    this.#flashTimer = window.setTimeout(() => {
      this.flashing = false;
    }, flashSeconds * 1000);
  }
  // template-lint forbids binding pointerdown; a hold starts there
  repeat = modifier(button => {
    const hold = event => {
      if (!this.args.repeats || event.button !== 0) return;
      this.#held = true;
      this.#didRepeat = false;
      this.#schedule(repeatTiming.delay, 0);
    };
    const letGo = () => {
      this.#held = false;
      window.clearTimeout(this.#holdTimer);
    };
    const ends = ['pointerup', 'pointerleave', 'pointercancel'];
    button.addEventListener('pointerdown', hold);
    ends.forEach(type => button.addEventListener(type, letGo));
    return () => {
      letGo();
      button.removeEventListener('pointerdown', hold);
      ends.forEach(type => button.removeEventListener(type, letGo));
    };
  });
  #schedule(seconds, count) {
    window.clearTimeout(this.#holdTimer);
    this.#holdTimer = window.setTimeout(() => {
      if (!this.#held || this.args.disabled) return;
      this.#didRepeat = true;
      this.args.onClick?.();
      this.#schedule(count < 10 ? repeatTiming.interval : repeatTiming.fast, count + 1);
    }, seconds * 1000);
  }
  willDestroy() {
    super.willDestroy();
    window.clearTimeout(this.#flashTimer);
    window.clearTimeout(this.#holdTimer);
  }
  static {
    setComponentTemplate(precompileTemplate("<button type=\"button\" class=\"canon-button canon-button--{{this.kind}}\n\t\t{{if this.filled \"canon-button--filled\"}}\n\t\t{{if this.icon \"canon-button--has-icon\"}}\n\t\t{{if this.oversized \"canon-button--oversized\"}}\n\t\t{{unless this.text \"canon-button--symbol\"}}\" data-canon-fit={{if this.fits \"\"}} disabled={{@disabled}} aria-label={{this.label}} {{press}} {{on \"click\" this.click}} {{this.repeat}} ...attributes>\n\t{{#let this.icon as |Icon|}}\n\t\t{{#if Icon}}\n\t\t\t<span class={{if this.oversized \"canon-button-watermark\" \"canon-button-icon\"}} aria-hidden=\"true\"><Icon /></span>\n\t\t{{/if}}\n\t{{/let}}\n\t{{#if this.text}}\n\t\t<span class=\"canon-button-title\">{{this.text}}</span>\n\t{{/if}}\n</button>", {
      strictMode: true,
      scope: () => ({
        press,
        on
      })
    }), this);
  }
}

export { CanonButton as default, flashSeconds, repeatTiming };
//# sourceMappingURL=canon-button.js.map
