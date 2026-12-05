import "./canon-swatch.css"
import Component from '@glimmer/component';
import { service } from '@ember/service';
import { on } from '@ember/modifier';
import { htmlSafe } from '@ember/template';
import { hex, takesBlackInk } from '../lib/colour.js';
import press from '../modifiers/canon-press.js';
import '../tokens-a16WLreD.js';
import { precompileTemplate } from '@ember/template-compilation';
import { setComponentTemplate } from '@ember/component';
import { g, i } from 'decorator-transforms/runtime-esm';

;

/**
 * One colour, its hex where it fits; a tap copies the hex. The swatch of a
 * CanonColourStrip palette. Its width comes from the parent (a grid cell or
 * a flex item that grows): it measures itself for the hex.
 */
class CanonSwatch extends Component {
  static {
    g(this.prototype, "toast", [service('canon-toast')]);
  }
  #toast = (i(this, "toast"), void 0);
  get hex() {
    return hex(this.args.colour);
  }
  get label() {
    const name = this.args.nameOf?.(this.hex);
    return name ? `${name} ${this.hex}` : this.hex;
  }
  get style() {
    const ink = takesBlackInk(this.args.colour) ? 'black' : 'white';
    return htmlSafe(`background: ${this.hex}; color: ${ink}`);
  }
  copy = () => void this.toast.copy(this.hex);
  static {
    setComponentTemplate(precompileTemplate("<button type=\"button\" class=\"canon-swatch\" style={{this.style}} aria-label={{this.label}} {{press}} {{on \"click\" this.copy}} ...attributes><span class=\"canon-swatch-hex\" aria-hidden=\"true\">{{this.hex}}</span></button>", {
      strictMode: true,
      scope: () => ({
        press,
        on
      })
    }), this);
  }
}

export { CanonSwatch as default };
//# sourceMappingURL=canon-swatch.js.map
