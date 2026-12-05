import "./canon-loader.css"
import { htmlSafe } from '@ember/template';
import '../tokens-a16WLreD.js';
import { precompileTemplate } from '@ember/template-compilation';
import { setComponentTemplate } from '@ember/component';
import templateOnly from '@ember/component/template-only';

;

function style(cell = 8, gap = 2) {
  return htmlSafe(`--canon-loader-cell: ${cell}px; --canon-loader-gap: ${gap}px`);
}
/**
 * 3 x 3 cell loader in the current colour, the web nds-loader: a lit head
 * runs clockwise round the eight outer cells over a lit centre.
 */
const CanonLoader = setComponentTemplate(precompileTemplate("<div class=\"canon-loader canon-loader--{{if @mode @mode \"snake\"}}\n\t\t{{if @reverse \"canon-loader--reverse\"}}\" role=\"status\" aria-label=\"Loading\" style={{style @cell @gap}} ...attributes>\n\t<span style={{htmlSafe \"--i: 0\"}}></span>\n\t<span style={{htmlSafe \"--i: 1\"}}></span>\n\t<span style={{htmlSafe \"--i: 2\"}}></span>\n\t<span style={{htmlSafe \"--i: 7\"}}></span>\n\t<i></i>\n\t<span style={{htmlSafe \"--i: 3\"}}></span>\n\t<span style={{htmlSafe \"--i: 6\"}}></span>\n\t<span style={{htmlSafe \"--i: 5\"}}></span>\n\t<span style={{htmlSafe \"--i: 4\"}}></span>\n</div>", {
  strictMode: true,
  scope: () => ({
    style,
    htmlSafe
  })
}), templateOnly());

export { CanonLoader as default };
//# sourceMappingURL=canon-loader.js.map
