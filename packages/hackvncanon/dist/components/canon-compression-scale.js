import "./canon-compression-scale.css"
import { htmlSafe } from '@ember/template';
import { modifier } from 'ember-modifier';
import CanonBar from './canon-bar.js';
import CanonFigure from './canon-figure.js';
import CanonLoader from './canon-loader.js';
import { barLabel, compressionScale, labelSpare } from '../lib/compression.js';
import { springEasing } from '../lib/motion.js';
import '../tokens-a16WLreD.js';
import { precompileTemplate } from '@ember/template-compilation';
import { setComponentTemplate } from '@ember/component';
import templateOnly from '@ember/component/template-only';

;

// the iOS bar spring: 0.6 s, damping 0.7
const springStyle = htmlSafe(`--canon-compression-scale-easing: ${springEasing(0.7)}`);
/** The label sits inside the fill when it fits with 20 px to spare, else after it. */
const place = modifier((bar, [share]) => {
  const label = bar.querySelector('.canon-compression-scale-label');
  const update = () => bar.toggleAttribute('data-inside', bar.clientWidth * share >= label.offsetWidth + labelSpare);
  update();
  const observer = new ResizeObserver(update);
  observer.observe(bar);
  return () => observer.disconnect();
});
const barStyle = (share, ink) => htmlSafe(`--canon-compression-scale-share: ${Math.min(Math.max(share, 0), 1)}; --canon-compression-scale-ink: ${ink}`);
const Bar = setComponentTemplate(precompileTemplate("<div class=\"canon-compression-scale-bar\" style={{barStyle @share @ink}} {{place @share (barLabel @label @bytes)}}>\n\t<CanonBar @share={{@share}} @fill={{@fill}} @track=\"transparent\" />\n\t<span class=\"canon-compression-scale-label\">{{barLabel @label @bytes}}</span>\n</div>", {
  strictMode: true,
  scope: () => ({
    barStyle,
    place,
    barLabel,
    CanonBar
  })
}), templateOnly());
const colour = grew => grew ? 'var(--canon-destructive)' : 'var(--canon-primary)';
/** Two bars to one scale, the original's bytes over the result's, with the saving as a figure. */
const CanonCompressionScale = setComponentTemplate(precompileTemplate("{{#let (compressionScale @before @after) as |scale|}}\n\t<div class=\"canon-compression-scale\" style={{springStyle}} ...attributes>\n\t\t<div class=\"canon-compression-scale-top\">\n\t\t\t{{#if @working}}\n\t\t\t\t<CanonLoader class=\"canon-compression-scale-loader\" @cell={{5}} @gap={{1}} />\n\t\t\t{{/if}}\n\t\t\t<CanonFigure @text={{scale.figure}} @unit={{scale.unit}} @colour={{colour scale.grew}} />\n\t\t</div>\n\t\t<Bar @label=\"Original\" @bytes={{@before}} @share={{1}} @fill=\"var(--canon-muted)\" @ink=\"var(--canon-foreground)\" />\n\t\t<Bar @label={{@format}} @bytes={{if scale.known @after 0}} @share={{scale.share}} @fill={{colour scale.grew}} @ink=\"var(--canon-primary-foreground)\" />\n\t</div>\n{{/let}}", {
  strictMode: true,
  scope: () => ({
    compressionScale,
    springStyle,
    CanonLoader,
    CanonFigure,
    colour,
    Bar
  })
}), templateOnly());

export { CanonCompressionScale as default };
//# sourceMappingURL=canon-compression-scale.js.map
