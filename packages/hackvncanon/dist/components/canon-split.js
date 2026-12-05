import "./canon-split.css"
import Component from '@glimmer/component';
import { htmlSafe } from '@ember/template';
import { modifier } from 'ember-modifier';
import '../tokens-a16WLreD.js';
import '../canon-page-HsjEKaUP.js';
import { precompileTemplate } from '@ember/template-compilation';
import { setComponentTemplate } from '@ember/component';

;

/** Share of the height a collapsing picture takes before it shrinks. */const collapseLimit = 0.6;
function naturalHeight(canvas, width) {
  const fixed = Number(canvas.dataset['canonHeight']);
  if (fixed) return fixed;
  const aspect = Number(canvas.dataset['canonAspect']) || 1;
  const frame = parseFloat(getComputedStyle(canvas).getPropertyValue('--canon-frame'));
  return width / aspect + (frame || 0) * 2;
}
const collapse = modifier((split, [collapsesTo]) => {
  if (collapsesTo === undefined) return;
  const body = split.querySelector(':scope > .canon-split-body');
  if (!body) return;
  const update = () => {
    const stacked = getComputedStyle(body).getPropertyValue('--canon-split-layout').trim() !== 'wide';
    const picture = split.querySelector(':scope > .canon-split-body > .canon-split-banner .canon-canvas, .canon-split--halves > .canon-split-body > .canon-split-sidebar > .canon-canvas:only-child');
    split.toggleAttribute('data-collapsing', stacked && !!picture);
    if (!stacked || !picture) return;
    const full = Math.min(naturalHeight(picture, split.clientWidth), split.clientHeight * collapseLimit);
    // stretches when pulled down
    const band = Math.max(Math.min(collapsesTo, full), full - body.scrollTop);
    split.style.setProperty('--canon-split-full', `${full}px`);
    split.style.setProperty('--canon-split-band', `${band}px`);
  };
  update();
  body.addEventListener('scroll', update, {
    passive: true
  });
  const size = new ResizeObserver(update);
  size.observe(split);
  const shape = new MutationObserver(update);
  shape.observe(body, {
    subtree: true,
    attributeFilter: ['data-canon-aspect', 'data-canon-height']
  });
  return () => {
    body.removeEventListener('scroll', update);
    size.disconnect();
    shape.disconnect();
  };
});
/**
 * Sidebar beside a main pane. Wide: a fixed sidebar on the leading side.
 * Narrower than 640 px or portrait: one column, sidebar first. On a
 * dual-screen device the panes meet at the crease. Sections that are a
 * CanonCanvas span their column; the rest keep the panel padding. The split
 * fills its parent's height.
 */
class CanonSplit extends Component {
  get style() {
    const width = this.args.sidebarWidth;
    return width === undefined ? undefined : htmlSafe(`--canon-split-sidebar: ${width}px`);
  }
  static {
    setComponentTemplate(precompileTemplate("<div class=\"canon-split\n\t\t{{if @halves \"canon-split--halves\"}}\n\t\t{{if @bannerSticks \"canon-split--sticks\"}}\n\t\t{{if @mainLeadsStacked \"canon-split--main-leads\"}}\n\t\t{{if @pictureMeetsCrease \"canon-split--meets-crease\"}}\n\t\t{{if @oneColumn \"canon-split--one-column\"}}\" style={{this.style}} {{collapse @collapsesTo}} ...attributes>\n\t<div class=\"canon-split-body\">\n\t\t{{#if (has-block \"banner\")}}\n\t\t\t<div class=\"canon-split-banner\">{{yield to=\"banner\"}}</div>\n\t\t{{/if}}\n\t\t{{#if (has-block \"sidebar\")}}\n\t\t\t<div class=\"canon-split-pane canon-split-sidebar canon-page\">\n\t\t\t\t{{yield to=\"sidebar\"}}\n\t\t\t</div>\n\t\t{{/if}}\n\t\t<div class=\"canon-split-rule\"></div>\n\t\t<div class=\"canon-split-pane canon-split-main canon-page\">\n\t\t\t{{yield to=\"main\"}}\n\t\t\t<div class=\"canon-split-end\">{{yield to=\"end\"}}</div>\n\t\t\t{{#if (has-block \"footer\")}}\n\t\t\t\t{{#unless @footerHidden}}\n\t\t\t\t\t<div class=\"canon-split-footer\">{{yield to=\"footer\"}}</div>\n\t\t\t\t{{/unless}}\n\t\t\t{{/if}}\n\t\t</div>\n\t</div>\n</div>", {
      strictMode: true,
      scope: () => ({
        collapse
      })
    }), this);
  }
}

export { collapseLimit, CanonSplit as default };
//# sourceMappingURL=canon-split.js.map
