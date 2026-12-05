import "./canon-palette-card.css"
import Component from '@glimmer/component';
import { tracked } from '@glimmer/tracking';
import { service } from '@ember/service';
import { fn } from '@ember/helper';
import { on } from '@ember/modifier';
import { htmlSafe } from '@ember/template';
import { hex, takesBlackInk, formatColour } from '../lib/colour.js';
import { springEasing } from '../lib/motion.js';
import CanonGrid from './canon-grid.js';
import CanonHeading from './canon-heading.js';
import '../tokens-a16WLreD.js';
import { precompileTemplate } from '@ember/template-compilation';
import { setComponentTemplate } from '@ember/component';
import { g, i } from 'decorator-transforms/runtime-esm';

;

/** Width of the widened swatch against the others. */const widened = 3;
const spring = springEasing(0.82);
/**
 * A palette as swatches meeting at hairlines, under a heading. A tap widens
 * a swatch to show its name and values; a tap on the widened swatch copies
 * its hex.
 */
class CanonPaletteCard extends Component {
  static {
    g(this.prototype, "toast", [service('canon-toast')]);
  }
  #toast = (i(this, "toast"), void 0);
  static {
    g(this.prototype, "picked", [tracked]);
  }
  #picked = (i(this, "picked"), void 0); // a pick holds until the selected arg changes
  get selected() {
    const {
      picked
    } = this;
    const index = picked && picked.over === this.args.selected ? picked.index : this.args.selected;
    return index !== undefined && index < this.args.colours.length ? index : undefined;
  }
  get stripStyle() {
    return htmlSafe(`block-size: ${this.args.height ?? 156}px; --canon-palette-spring: ${spring}`);
  }
  get detailFormat() {
    return [this.args.primaryFormat ?? 'hex', this.args.secondaryFormat ?? 'rgb'].find(format => format !== 'hex') ?? 'oklch';
  }
  get swatches() {
    return this.args.colours.map((colour, index) => {
      const code = hex(colour);
      const wide = index === this.selected;
      const name = wide ? this.args.nameOf?.(code) : undefined;
      return {
        index,
        hex: code,
        wide,
        name,
        label: this.args.nameOf?.(code) ?? code,
        details: formatColour(colour, this.detailFormat),
        style: htmlSafe(`background: ${code}; color: ${takesBlackInk(colour) ? 'black' : 'white'}; flex-grow: ${wide ? widened : 1}`)
      };
    });
  }
  tap = index => {
    if (index === this.selected) {
      void this.toast.copy(hex(this.args.colours[index]));
      return;
    }
    this.picked = {
      index,
      over: this.args.selected
    };
    this.args.onSelect?.(index);
  };
  static {
    setComponentTemplate(precompileTemplate("<div class=\"canon-palette-card\" ...attributes>\n\t<CanonHeading @text={{@title}} />\n\t{{yield to=\"picker\"}}\n\t<div class=\"canon-palette-card-strip\" style={{this.stripStyle}}>\n\t\t{{#each this.swatches key=\"@index\" as |swatch|}}\n\t\t\t<button type=\"button\" class=\"canon-palette-card-swatch\n\t\t\t\t\t{{if swatch.wide \"canon-palette-card-swatch--wide\"}}\" style={{swatch.style}} aria-label={{swatch.label}} aria-pressed={{if swatch.wide \"true\" \"false\"}} {{on \"click\" (fn this.tap swatch.index)}}>\n\t\t\t\t<span class=\"canon-palette-card-name\">{{swatch.name}}</span>\n\t\t\t\t<span class=\"canon-palette-card-details\">{{swatch.details}}</span>\n\t\t\t\t<span class=\"canon-palette-card-hex\">{{swatch.hex}}</span>\n\t\t\t</button>\n\t\t{{/each}}\n\t</div>\n\t{{#if (has-block \"actions\")}}\n\t\t<CanonGrid>{{yield to=\"actions\"}}</CanonGrid>\n\t{{/if}}\n</div>", {
      strictMode: true,
      scope: () => ({
        CanonHeading,
        on,
        fn,
        CanonGrid
      })
    }), this);
  }
}

export { CanonPaletteCard as default, widened };
//# sourceMappingURL=canon-palette-card.js.map
