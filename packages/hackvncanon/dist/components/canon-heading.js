import "./canon-heading.css"
import '../tokens-a16WLreD.js';
import { precompileTemplate } from '@ember/template-compilation';
import { setComponentTemplate } from '@ember/component';
import templateOnly from '@ember/component/template-only';

;

const CanonHeading = setComponentTemplate(precompileTemplate("<h2 class=\"canon-heading\" ...attributes>{{@text}}</h2>", {
  strictMode: true
}), templateOnly());

export { CanonHeading as default };
//# sourceMappingURL=canon-heading.js.map
