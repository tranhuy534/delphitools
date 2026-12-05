import "./canon-sidebar.css"
import '../tokens-a16WLreD.js';
import { precompileTemplate } from '@ember/template-compilation';
import { setComponentTemplate } from '@ember/component';
import templateOnly from '@ember/component/template-only';

;

function state(collapsed) {
  if (collapsed === true) return 'canon-sidebar--collapsed';
  if (collapsed === false) return 'canon-sidebar--expanded';
  return undefined;
}
/**
 * The window's navigation column (Sidebar): 240 px of 44 px rows on the
 * muted background, the gaps between rows and cells showing the border
 * colour, a frame-width rule on the trailing edge.
 */
const CanonSidebar = setComponentTemplate(precompileTemplate("<nav class=\"canon-sidebar\n\t\t{{state @collapsed}}\n\t\t{{if @compact \"canon-sidebar--compact\"}}\" ...attributes>\n\t{{#if (has-block \"hero\")}}\n\t\t<div class=\"canon-sidebar-hero\">{{yield to=\"hero\"}}</div>\n\t{{/if}}\n\t<div class=\"canon-sidebar-scroll\">\n\t\t<div class=\"canon-sidebar-rows\">{{yield}}</div>\n\t</div>\n</nav>", {
  strictMode: true,
  scope: () => ({
    state
  })
}), templateOnly());

export { CanonSidebar as default };
//# sourceMappingURL=canon-sidebar.js.map
