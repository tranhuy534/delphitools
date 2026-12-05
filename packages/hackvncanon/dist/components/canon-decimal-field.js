import Component from '@glimmer/component';
import { tracked } from '@glimmer/tracking';
import { on } from '@ember/modifier';
import CanonStepper from './canon-stepper.js';
import { formatDecimal, roundDecimal, parseDecimal } from '../lib/number.js';
import '../tokens-a16WLreD.js';
import { precompileTemplate } from '@ember/template-compilation';
import { setComponentTemplate } from '@ember/component';
import { g, i } from 'decorator-transforms/runtime-esm';

/** Typing commits after this pause, or when the field loses focus. */const typingPauseMs = 600;
/** A decimal number with step buttons and a unit; seconds by default. */
class CanonDecimalField extends Component {
  static {
    g(this.prototype, "held", [tracked]);
  }
  #held = (i(this, "held"), void 0);
  static {
    g(this.prototype, "draft", [tracked]);
  }
  #draft = (i(this, "draft"), void 0);
  #typing;
  get decimals() {
    return this.args.decimals ?? 3;
  }
  get unit() {
    return this.args.unit ?? 's';
  }
  get min() {
    return this.args.min ?? (this.args.signed ? -Infinity : 0);
  }
  get max() {
    return this.args.max ?? Infinity;
  }
  get value() {
    const {
      held
    } = this;
    return held && held.over === this.args.value ? held.value : this.args.value;
  }
  get text() {
    return this.draft ?? formatDecimal(this.value, this.decimals);
  }
  apply(raw) {
    const next = roundDecimal(raw, this.decimals, this.min, this.max);
    if (next === this.value) return;
    this.held = {
      value: next,
      over: this.args.value
    };
    this.args.onChange?.(next);
  }
  step = direction => {
    this.draft = undefined;
    this.apply(this.value + direction * (this.args.step ?? 0.1));
  };
  commit() {
    window.clearTimeout(this.#typing);
    const typed = this.draft === undefined ? undefined : parseDecimal(this.draft);
    if (typed !== undefined) this.apply(typed);
  }
  typed = event => {
    this.draft = event.target.value;
    window.clearTimeout(this.#typing);
    this.#typing = window.setTimeout(() => this.commit(), typingPauseMs);
  };
  key = event => {
    if (event.key === 'Enter') event.target.blur();
    if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
    event.preventDefault();
    this.commit();
    this.step(event.key === 'ArrowUp' ? 1 : -1);
  };
  leave = () => {
    this.commit();
    this.draft = undefined;
  };
  willDestroy() {
    super.willDestroy();
    window.clearTimeout(this.#typing);
  }
  static {
    setComponentTemplate(precompileTemplate("<CanonStepper class=\"canon-decimal-field\" @onStep={{this.step}} @disabled={{@disabled}} ...attributes>\n\t<span class=\"canon-stepper-value\">\n\t\t{{!-- template-lint-disable require-input-label no-redundant-role --}}\n\t\t<input type=\"text\" class=\"canon-stepper-field canon-decimal-field-input\" role=\"spinbutton\" aria-valuenow={{this.value}} aria-valuetext=\"{{this.text}} {{this.unit}}\" inputmode={{if @signed \"text\" \"decimal\"}} enterkeyhint=\"done\" aria-labelledby={{@labelledBy}} aria-label={{@label}} value={{this.text}} disabled={{@disabled}} {{on \"input\" this.typed}} {{on \"keydown\" this.key}} {{on \"blur\" this.leave}} />\n\t\t<span class=\"canon-stepper-unit\">{{this.unit}}</span>\n\t</span>\n</CanonStepper>", {
      strictMode: true,
      scope: () => ({
        CanonStepper,
        on
      })
    }), this);
  }
}

export { CanonDecimalField as default, typingPauseMs };
//# sourceMappingURL=canon-decimal-field.js.map
