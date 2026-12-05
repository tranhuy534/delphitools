import Component from '@glimmer/component';
import { tracked } from '@glimmer/tracking';
import { on } from '@ember/modifier';
import CanonStepper from './canon-stepper.js';
import { Hold } from '../lib/hold.js';
import { clamp, parseInteger } from '../lib/number.js';
import '../tokens-a16WLreD.js';
import { precompileTemplate } from '@ember/template-compilation';
import { setComponentTemplate } from '@ember/component';
import { g, i } from 'decorator-transforms/runtime-esm';

/** Integer with step buttons either side. Arrow keys step too. */class CanonNumberField extends Component {
  hold = new Hold();
  static {
    g(this.prototype, "draft", [tracked]);
  }
  #draft = (i(this, "draft"), void 0);
  get min() {
    return this.args.min ?? 0;
  }
  get max() {
    return this.args.max ?? Number.MAX_SAFE_INTEGER;
  }
  get value() {
    const held = this.args.onChange ? undefined : this.hold.read(this.args.value);
    return clamp(held ?? this.args.value, this.min, this.max);
  }
  get text() {
    return this.draft ?? String(this.value);
  }
  commit(value) {
    if (value === this.value) return;
    this.hold.set(value);
    this.args.onChange?.(value);
  }
  nudge = direction => {
    this.draft = undefined;
    this.commit(clamp(this.value + direction * (this.args.step ?? 1), this.min, this.max));
  };
  typed = event => {
    this.draft = event.target.value;
    const value = parseInteger(this.draft);
    if (value !== undefined && value >= this.min && value <= this.max) this.commit(value);
  };
  key = event => {
    if (event.key === 'Enter') event.target.blur();
    if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
    event.preventDefault();
    this.nudge(event.key === 'ArrowUp' ? 1 : -1);
  };
  leave = () => {
    this.draft = undefined;
  };
  static {
    setComponentTemplate(precompileTemplate("<CanonStepper class=\"canon-number-field\" @onStep={{this.nudge}} @disabled={{@disabled}} ...attributes>\n\t<span class=\"canon-stepper-value\">\n\t\t{{!-- template-lint-disable require-input-label no-redundant-role --}}\n\t\t<input type=\"text\" class=\"canon-stepper-field\" role=\"spinbutton\" aria-valuenow={{this.value}} aria-valuemin={{this.min}} aria-valuemax={{this.max}} inputmode={{if (negative this.min) \"text\" \"numeric\"}} enterkeyhint=\"done\" aria-labelledby={{@labelledBy}} aria-label={{@label}} value={{this.text}} disabled={{@disabled}} {{on \"input\" this.typed}} {{on \"keydown\" this.key}} {{on \"blur\" this.leave}} />\n\t\t{{#if @unit}}<span class=\"canon-stepper-unit\">{{@unit}}</span>{{/if}}\n\t</span>\n</CanonStepper>", {
      strictMode: true,
      scope: () => ({
        CanonStepper,
        negative,
        on
      })
    }), this);
  }
}
function negative(value) {
  return value < 0;
}

export { CanonNumberField as default };
//# sourceMappingURL=canon-number-field.js.map
