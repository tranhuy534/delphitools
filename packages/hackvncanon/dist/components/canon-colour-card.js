import "./canon-colour-card.css"
import Component from '@glimmer/component';
import { htmlSafe } from '@ember/template';
import { hex, formatColour, formatLabel, contrastRatio, contrastFigure, contrastLevels } from '../lib/colour.js';
import CanonValueLine from './canon-value-line.js';
import '../tokens-a16WLreD.js';
import { precompileTemplate } from '@ember/template-compilation';
import { setComponentTemplate } from '@ember/component';

;

/**
 * A paint chip: the colour over its name and values. The swatch carries
 * white and black type with their contrast ratios; each value line copies
 * itself on a tap.
 */
class CanonColourCard extends Component {
  get layout() {
    return this.args.layout ?? 'chip';
  }
  get hex() {
    return hex(this.args.colour);
  }
  get name() {
    return this.args.name ?? this.args.nameOf?.(this.hex) ?? this.hex;
  }
  get swatchStyle() {
    return htmlSafe(`background: ${this.hex}`);
  }
  get lines() {
    const shown = ['hex'];
    for (const format of [this.args.primaryFormat ?? 'hex', this.args.secondaryFormat ?? 'rgb', 'oklch', 'rgb']) {
      if (!shown.includes(format)) shown.push(format);
    }
    return shown.slice(0, this.layout === 'chip' ? 3 : 1).map(format => ({
      label: formatLabel(format),
      value: formatColour(this.args.colour, format)
    }));
  }
  get inks() {
    return [1, 0].map(level => {
      const ratio = contrastRatio(this.args.colour, [level, level, level]);
      const faint = ratio < contrastLevels.aa;
      return {
        figure: contrastFigure(ratio),
        style: htmlSafe(`color: ${level ? 'white' : 'black'}; opacity: ${faint ? 0.45 : 1}`)
      };
    });
  }
  static {
    setComponentTemplate(precompileTemplate("<div class=\"canon-colour-card canon-colour-card--{{this.layout}}\" ...attributes>\n\t<div class=\"canon-colour-card-swatch\" style={{this.swatchStyle}}>\n\t\t{{#if (eq this.layout \"chip\")}}\n\t\t\t{{#each this.inks as |ink|}}\n\t\t\t\t<span class=\"canon-colour-card-ink\" style={{ink.style}} aria-hidden=\"true\">\n\t\t\t\t\t<span class=\"canon-colour-card-specimen\">Aa</span>\n\t\t\t\t\t<span class=\"canon-colour-card-ratio\">{{ink.figure}}</span>\n\t\t\t\t</span>\n\t\t\t{{/each}}\n\t\t{{/if}}\n\t</div>\n\t<div class=\"canon-colour-card-info\">\n\t\t<div class=\"canon-colour-card-name\">{{this.name}}</div>\n\t\t{{#each this.lines as |line|}}\n\t\t\t<CanonValueLine @label={{line.label}} @value={{line.value}} />\n\t\t{{/each}}\n\t</div>\n</div>", {
      strictMode: true,
      scope: () => ({
        eq,
        CanonValueLine
      })
    }), this);
  }
}
function eq(a, b) {
  return a === b;
}

export { CanonColourCard as default };
//# sourceMappingURL=canon-colour-card.js.map
