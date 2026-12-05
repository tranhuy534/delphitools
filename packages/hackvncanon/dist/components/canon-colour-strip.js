import "./canon-colour-strip.css"
import Component from '@glimmer/component';
import { service } from '@ember/service';
import { on } from '@ember/modifier';
import { htmlSafe } from '@ember/template';
import { formatColour, hex } from '../lib/colour.js';
import press from '../modifiers/canon-press.js';
import CanonSwatch from './canon-swatch.js';
import '../tokens-a16WLreD.js';
import { precompileTemplate } from '@ember/template-compilation';
import { setComponentTemplate } from '@ember/component';
import { g, i } from 'decorator-transforms/runtime-esm';

;

/**
 * A strip along the bottom of a colour picture: swatch, nearest name, the
 * colour in the primary format; a tap copies the value. Place it under the
 * picture inside the same canvas.
 */
class CanonColourStrip extends Component {
  static {
    g(this.prototype, "toast", [service('canon-toast')]);
  }
  #toast = (i(this, "toast"), void 0);
  get value() {
    return formatColour(this.args.colour, this.args.format ?? 'hex');
  }
  get name() {
    return this.args.nameOf?.(hex(this.args.colour));
  }
  get swatchStyle() {
    return htmlSafe(`background: ${hex(this.args.colour)}`);
  }
  get showsPalette() {
    return (this.args.palette?.length ?? 0) > 0;
  }
  copy = () => void this.toast.copy(this.value);
  static {
    setComponentTemplate(precompileTemplate("<div class=\"canon-colour-strip\" ...attributes>\n\t{{#if this.showsPalette}}\n\t\t<div class=\"canon-colour-strip-palette\">\n\t\t\t{{#each @palette as |colour|}}\n\t\t\t\t<CanonSwatch @colour={{colour}} @nameOf={{@nameOf}} />\n\t\t\t{{/each}}\n\t\t</div>\n\t{{else}}\n\t\t<button type=\"button\" class=\"canon-colour-strip-single\" aria-label=\"{{this.name}} {{this.value}}\" {{press}} {{on \"click\" this.copy}}>\n\t\t\t<span class=\"canon-colour-strip-swatch\" style={{this.swatchStyle}}></span>\n\t\t\t<span class=\"canon-colour-strip-text\">\n\t\t\t\t{{#if this.name}}\n\t\t\t\t\t<span class=\"canon-colour-strip-name\">{{this.name}}</span>\n\t\t\t\t{{/if}}\n\t\t\t\t<span class=\"canon-colour-strip-value\">{{this.value}}</span>\n\t\t\t</span>\n\t\t</button>\n\t{{/if}}\n</div>", {
      strictMode: true,
      scope: () => ({
        CanonSwatch,
        press,
        on
      })
    }), this);
  }
}

export { CanonColourStrip as default };
//# sourceMappingURL=canon-colour-strip.js.map
