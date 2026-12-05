import "./canon-bar.css"
import { htmlSafe } from '@ember/template';
import '../tokens-a16WLreD.js';
import { precompileTemplate } from '@ember/template-compilation';
import { setComponentTemplate } from '@ember/component';
import templateOnly from '@ember/component/template-only';

;

function style(share, fill, track) {
  const parts = [`--canon-bar-share: ${Math.min(Math.max(share, 0), 1)}`];
  if (fill) parts.push(`--canon-bar-fill: ${fill}`);
  if (track) parts.push(`--canon-bar-track: ${track}`);
  return htmlSafe(parts.join('; '));
}
/** A bar filled from the leading edge. */
const CanonBar = setComponentTemplate(precompileTemplate("<div class=\"canon-bar\" style={{style @share @fill @track}} ...attributes><div class=\"canon-bar-fill\"></div></div>", {
  strictMode: true,
  scope: () => ({
    style
  })
}), templateOnly());

export { CanonBar as default };
//# sourceMappingURL=canon-bar.js.map
