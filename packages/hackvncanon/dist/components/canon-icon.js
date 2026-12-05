import { htmlSafe } from '@ember/template';
import { precompileTemplate } from '@ember/template-compilation';
import { setComponentTemplate } from '@ember/component';
import templateOnly from '@ember/component/template-only';

// lucide's fixed 24 px size would override the CSS box the call site gives the svg
const unsized = svg => htmlSafe(svg.replace(/\s(?:width|height)="24"/g, ''));
const CanonIcon = setComponentTemplate(precompileTemplate("{{unsized @svg}}", {
  strictMode: true,
  scope: () => ({
    unsized
  })
}), templateOnly());

export { CanonIcon as default };
//# sourceMappingURL=canon-icon.js.map
