import "./canon-status.css"
import '../tokens-a16WLreD.js';
import { precompileTemplate } from '@ember/template-compilation';
import { setComponentTemplate } from '@ember/component';
import templateOnly from '@ember/component/template-only';

;

/** A short state word in the colour of its tone: ok, warn or muted. */const CanonStatus = setComponentTemplate(precompileTemplate("<div class=\"canon-status canon-status--{{@tone}}\n\t\t{{if @row \"canon-status--row\"}}\" role=\"status\" ...attributes>{{@text}}</div>", {
  strictMode: true
}), templateOnly());

export { CanonStatus as default };
//# sourceMappingURL=canon-status.js.map
