import "./canon-empty-row.css"
import '../tokens-a16WLreD.js';
import { precompileTemplate } from '@ember/template-compilation';
import { setComponentTemplate } from '@ember/component';
import templateOnly from '@ember/component/template-only';

;

const CanonEmptyRow = setComponentTemplate(precompileTemplate("<div class=\"canon-empty-row\" ...attributes>{{@text}}</div>", {
  strictMode: true
}), templateOnly());

export { CanonEmptyRow as default };
//# sourceMappingURL=canon-empty-row.js.map
