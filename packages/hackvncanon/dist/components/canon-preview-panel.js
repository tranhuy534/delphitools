import "./canon-preview-panel.css"
import '../tokens-a16WLreD.js';
import { precompileTemplate } from '@ember/template-compilation';
import { setComponentTemplate } from '@ember/component';
import templateOnly from '@ember/component/template-only';

;

/** Framed preview: caption row, hairline, then the content flush beneath. */const CanonPreviewPanel = setComponentTemplate(precompileTemplate("<figure class=\"canon-preview-panel\" ...attributes>\n\t<figcaption class=\"canon-preview-panel-header\">\n\t\t<span class=\"canon-preview-panel-caption\">{{@caption}}</span>\n\t\t{{#if @detail}}\n\t\t\t<span class=\"canon-preview-panel-detail\">{{@detail}}</span>\n\t\t{{/if}}\n\t</figcaption>\n\t<div class=\"canon-preview-panel-content\">{{yield}}</div>\n</figure>", {
  strictMode: true
}), templateOnly());

export { CanonPreviewPanel as default };
//# sourceMappingURL=canon-preview-panel.js.map
