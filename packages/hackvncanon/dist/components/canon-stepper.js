import "./canon-stepper.css"
import { fn } from '@ember/helper';
import CanonButton from './canon-button.js';
import { Plus, Minus } from '../lib/control-icons.js';
import '../tokens-a16WLreD.js';
import { precompileTemplate } from '@ember/template-compilation';
import { setComponentTemplate } from '@ember/component';
import templateOnly from '@ember/component/template-only';

;

/** Minus and plus cells either side of a field's cell, divided by hairlines. */const CanonStepper = setComponentTemplate(precompileTemplate("<div class=\"canon-stepper\" ...attributes>\n\t<CanonButton class=\"canon-stepper-minus\" @kind=\"cell\" @icon={{Minus}} @label=\"Decrease\" @repeats={{true}} @disabled={{@disabled}} @onClick={{fn @onStep -1}} />\n\t{{!-- template-lint-disable require-input-label --}}\n\t<label class=\"canon-stepper-centre\">{{yield}}</label>\n\t<CanonButton class=\"canon-stepper-plus\" @kind=\"cell\" @icon={{Plus}} @label=\"Increase\" @repeats={{true}} @disabled={{@disabled}} @onClick={{fn @onStep 1}} />\n</div>", {
  strictMode: true,
  scope: () => ({
    CanonButton,
    Minus,
    fn,
    Plus
  })
}), templateOnly());

export { CanonStepper as default };
//# sourceMappingURL=canon-stepper.js.map
