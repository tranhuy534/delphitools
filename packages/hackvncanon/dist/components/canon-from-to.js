import "./canon-from-to.css"
import CanonMenuCell from './canon-menu-cell.js';
import { ArrowRight } from '../lib/control-icons.js';
import '../tokens-a16WLreD.js';
import { precompileTemplate } from '@ember/template-compilation';
import { setComponentTemplate } from '@ember/component';
import templateOnly from '@ember/component/template-only';

;

/** Two menus of the same choices with an arrow between: a conversion from one to the other. */const CanonFromTo = setComponentTemplate(precompileTemplate("<div class=\"canon-from-to\" role=\"group\" ...attributes>\n\t<CanonMenuCell @items={{@items}} @selected={{@from}} @label={{if @fromLabel @fromLabel \"From\"}} @disabled={{@disabled}} @onChange={{@onFromChange}} />\n\t<span class=\"canon-from-to-arrow\" aria-hidden=\"true\"><ArrowRight /></span>\n\t<CanonMenuCell @items={{@items}} @selected={{@to}} @label={{if @toLabel @toLabel \"To\"}} @disabled={{@disabled}} @onChange={{@onToChange}} />\n</div>", {
  strictMode: true,
  scope: () => ({
    CanonMenuCell,
    ArrowRight
  })
}), templateOnly());

export { CanonFromTo as default };
//# sourceMappingURL=canon-from-to.js.map
