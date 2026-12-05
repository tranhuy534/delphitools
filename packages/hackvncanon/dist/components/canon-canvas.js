import "./canon-canvas.css"
import Component from '@glimmer/component';
import { tracked } from '@glimmer/tracking';
import { htmlSafe } from '@ember/template';
import { modifier } from 'ember-modifier';
import '../tokens-a16WLreD.js';
import { precompileTemplate } from '@ember/template-compilation';
import { setComponentTemplate } from '@ember/component';
import { g, i } from 'decorator-transforms/runtime-esm';

;

/**
 * Edge-to-edge band for a picture, a preview or a drawing surface, ruled
 * above and below. As a page section it spans its column; as a CanonSplit
 * banner it spans every column. Place it between blocks of CanonRows.
 */
class CanonCanvas extends Component {
  static {
    g(this.prototype, "fitted", [tracked]);
  }
  #fitted = (i(this, "fitted"), void 0);
  static {
    g(this.prototype, "eases", [tracked], function () {
      return false;
    });
  }
  #eases = (i(this, "eases"), void 0);
  get collapsed() {
    return this.args.fitting && this.fitted === 0;
  }
  get style() {
    const {
      height,
      aspect,
      maxHeight,
      background
    } = this.args;
    const natural = height !== undefined ? `${height}px` : `calc(100cqw / ${aspect ?? 1} + 2 * var(--canon-frame))`;
    const parts = [`--canon-canvas-natural: ${natural}`];
    if (this.args.fitting && this.fitted !== undefined) parts.push(`--canon-canvas-fitted: ${this.fitted}px`);
    if (maxHeight !== undefined) parts.push(`--canon-canvas-max: ${maxHeight}px`);
    if (background) parts.push(`--canon-canvas-background: ${background}`);
    return htmlSafe(parts.join('; '));
  }
  fit = modifier(element => {
    let width;
    const observer = new ResizeObserver(([entry]) => {
      const box = entry?.borderBoxSize[0];
      if (!box) return;
      this.eases = Boolean(this.args.animated) && box.inlineSize === width;
      width = box.inlineSize;
      this.fitted = box.blockSize;
    });
    observer.observe(element);
    return () => observer.disconnect();
  });
  static {
    setComponentTemplate(precompileTemplate("<div class=\"canon-canvas\n\t\t{{if (eq @boxing \"unlessWide\") \"canon-canvas--unless-wide\"}}\n\t\t{{if @pattern \"canon-canvas--pattern\"}}\n\t\t{{if @fitting \"canon-canvas--fitting\"}}\n\t\t{{if this.collapsed \"canon-canvas--collapsed\"}}\n\t\t{{if this.eases \"canon-canvas--eases\"}}\" style={{this.style}} data-canon-height={{@height}} data-canon-aspect={{@aspect}} ...attributes>\n\t<div class=\"canon-canvas-content\">\n\t\t{{#if @fitting}}\n\t\t\t<div class=\"canon-canvas-fit\" {{this.fit}}>{{yield}}</div>\n\t\t{{else}}\n\t\t\t{{yield}}\n\t\t{{/if}}\n\t</div>\n</div>", {
      strictMode: true,
      scope: () => ({
        eq
      })
    }), this);
  }
}
function eq(a, b) {
  return a === b;
}

export { CanonCanvas as default };
//# sourceMappingURL=canon-canvas.js.map
