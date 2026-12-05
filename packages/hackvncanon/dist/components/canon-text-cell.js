import "./canon-text-cell.css"
import { on } from '@ember/modifier';
import '../tokens-a16WLreD.js';
import { precompileTemplate } from '@ember/template-compilation';
import { setComponentTemplate } from '@ember/component';
import templateOnly from '@ember/component/template-only';

;

function edited(onChange) {
  return event => onChange?.(event.target.value);
}
function blurOnEnter(event) {
  if (event.key === 'Enter') event.target.blur();
}
/** Text field that meets its row's edges. */
const CanonTextCell = setComponentTemplate(precompileTemplate("<input type=\"text\" class=\"canon-text-cell\" value={{@value}} placeholder={{@placeholder}} enterkeyhint=\"done\" ...attributes {{on \"input\" (edited @onChange)}} {{on \"keydown\" blurOnEnter}} />", {
  strictMode: true,
  scope: () => ({
    on,
    edited,
    blurOnEnter
  })
}), templateOnly());

export { CanonTextCell as default };
//# sourceMappingURL=canon-text-cell.js.map
