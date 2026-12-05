import "./canon-big-number-field.css"
import { on } from '@ember/modifier';
import CanonStepper from './canon-stepper.js';
import '../tokens-a16WLreD.js';
import { precompileTemplate } from '@ember/template-compilation';
import { setComponentTemplate } from '@ember/component';
import templateOnly from '@ember/component/template-only';

;

function typed(onInput) {
  return event => onInput?.(event.target.value);
}
function keys(onStep) {
  return event => {
    if (event.key === 'Enter') event.target.blur();
    if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
    event.preventDefault();
    onStep(event.key === 'ArrowUp' ? 1 : -1);
  };
}
function ended(onEndEditing) {
  return () => onEndEditing?.();
}
/** A tool's main number, large and centred over its unit, between step buttons. */
const CanonBigNumberField = setComponentTemplate(precompileTemplate("<CanonStepper class=\"canon-big-number-field\" @onStep={{@onStep}} @disabled={{@disabled}} ...attributes>\n\t<span class=\"canon-big-number-field-stack\">\n\t\t{{!-- template-lint-disable require-input-label --}}\n\t\t<input type=\"text\" class=\"canon-big-number-field-input\" inputmode=\"decimal\" enterkeyhint=\"done\" autocomplete=\"off\" spellcheck=\"false\" value={{@value}} placeholder={{@placeholder}} aria-labelledby={{@labelledBy}} aria-label={{@label}} disabled={{@disabled}} {{on \"input\" (typed @onInput)}} {{on \"keydown\" (keys @onStep)}} {{on \"blur\" (ended @onEndEditing)}} />\n\t\t{{#if @unit}}\n\t\t\t<span class=\"canon-big-number-field-unit\">{{@unit}}</span>\n\t\t{{/if}}\n\t</span>\n</CanonStepper>", {
  strictMode: true,
  scope: () => ({
    CanonStepper,
    on,
    typed,
    keys,
    ended
  })
}), templateOnly());

export { CanonBigNumberField as default };
//# sourceMappingURL=canon-big-number-field.js.map
