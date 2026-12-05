import "./canon-rule.css"
import '../tokens-a16WLreD.js';
import { precompileTemplate } from '@ember/template-compilation';
import { setComponentTemplate } from '@ember/component';
import templateOnly from '@ember/component/template-only';

;

const CanonRule = setComponentTemplate(precompileTemplate("<div class=\"canon-rule {{if @vertical \"canon-rule--vertical\"}}\" role=\"separator\" aria-orientation={{if @vertical \"vertical\" \"horizontal\"}} ...attributes></div>", {
  strictMode: true
}), templateOnly());

export { CanonRule as default };
//# sourceMappingURL=canon-rule.js.map
