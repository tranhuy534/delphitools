import { htmlSafe } from '@ember/template';
import '../tokens-a16WLreD.js';
import '../canon-page-HsjEKaUP.js';
import { precompileTemplate } from '@ember/template-compilation';
import { setComponentTemplate } from '@ember/component';
import templateOnly from '@ember/component/template-only';

function style(maxWidth) {
  return maxWidth === null ? undefined : htmlSafe(`--canon-page-max-width: ${maxWidth ?? 720}px`);
}
/**
 * Scrolling tool body. Sections are centred, capped at maxWidth and inset by
 * the panel padding; a CanonCanvas section spans the full width instead
 * (CanonPage and CanonPaddedSection).
 */
const CanonPage = setComponentTemplate(precompileTemplate("<div class=\"canon-page\" style={{style @maxWidth}} ...attributes>\n\t{{yield}}\n</div>", {
  strictMode: true,
  scope: () => ({
    style
  })
}), templateOnly());

export { CanonPage as default };
//# sourceMappingURL=canon-page.js.map
