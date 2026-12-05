import "./canon-rows.css"
import '../tokens-a16WLreD.js';
import { precompileTemplate } from '@ember/template-compilation';
import { setComponentTemplate } from '@ember/component';
import templateOnly from '@ember/component/template-only';

;

/** Rows separated by hairlines: the gaps show the border colour. */const CanonRows = setComponentTemplate(precompileTemplate("<div class=\"canon-rows {{if @framed \"canon-rows--framed\"}}\" ...attributes>{{yield}}</div>", {
  strictMode: true
}), templateOnly());

export { CanonRows as default };
//# sourceMappingURL=canon-rows.js.map
