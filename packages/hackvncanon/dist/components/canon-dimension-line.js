import "./canon-dimension-line.css"
import CanonFigure from './canon-figure.js';
import '../tokens-a16WLreD.js';
import { precompileTemplate } from '@ember/template-compilation';
import { setComponentTemplate } from '@ember/component';
import templateOnly from '@ember/component/template-only';

;

const text = pixels => String(pixels);
/**
 * A measured span: a rule with end ticks along its bottom edge, the pixel
 * figure centred above it. Placed by the consumer with inset and size
 * properties (`dimensionLines` in `lib/dimension-line.ts`), before the turn.
 */
const CanonDimensionLine = setComponentTemplate(precompileTemplate("<span class=\"canon-dimension-line\n\t\t{{if @down \"canon-dimension-line--down\"}}\n\t\t{{if @blank \"canon-dimension-line--blank\"}}\" aria-hidden=\"true\" ...attributes>\n\t{{#unless @blank}}\n\t\t<CanonFigure class=\"canon-dimension-line-figure\" @text={{text @pixels}} @unit=\"px\" @size={{17}} @halo=\"var(--canon-muted)\" />\n\t{{/unless}}\n</span>", {
  strictMode: true,
  scope: () => ({
    CanonFigure,
    text
  })
}), templateOnly());

export { CanonDimensionLine as default };
//# sourceMappingURL=canon-dimension-line.js.map
