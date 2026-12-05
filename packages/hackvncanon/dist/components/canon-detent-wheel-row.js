import "./canon-detent-wheel-row.css"
import { htmlSafe } from '@ember/template';
import '../tokens-a16WLreD.js';
import { precompileTemplate } from '@ember/template-compilation';
import { setComponentTemplate } from '@ember/component';
import templateOnly from '@ember/component/template-only';

;

function focusStyle(focus) {
  return htmlSafe(`--canon-detent-focus: ${focus}`);
}
/** A centred label for a CanonDetentWheel row that brightens as it nears the centre line. */
const CanonDetentWheelRow = setComponentTemplate(precompileTemplate("<div class=\"canon-detent-wheel-row\" style={{focusStyle @focus}} ...attributes>{{yield}}</div>", {
  strictMode: true,
  scope: () => ({
    focusStyle
  })
}), templateOnly());

export { CanonDetentWheelRow as default };
//# sourceMappingURL=canon-detent-wheel-row.js.map
