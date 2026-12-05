import "./canon-colour-well.css"
import Component from '@glimmer/component';
import { on } from '@ember/modifier';
import { htmlSafe } from '@ember/template';
import { hex, formatColour, parseHex } from '../lib/colour.js';
import press from '../modifiers/canon-press.js';
import '../tokens-a16WLreD.js';
import { precompileTemplate } from '@ember/template-compilation';
import { setComponentTemplate } from '@ember/component';

;

/** Swatch cell that opens the system picker, beside a hex field. */class CanonColourWell extends Component {
  get hex() {
    return hex(this.args.colour);
  }
  get digits() {
    return this.hex.slice(1);
  }
  get swatchStyle() {
    return htmlSafe(`background: ${this.hex}`);
  }
  get echo() {
    const {
      format
    } = this.args;
    return format && format !== 'hex' ? formatColour(this.args.colour, format) : undefined;
  }
  picked = event => {
    const colour = parseHex(event.target.value);
    if (colour) this.args.onChange?.(colour);
  };
  typed = event => {
    const field = event.target;
    const digits = field.value.replace(/[^\da-f]/gi, '');
    const colour = digits.length === 6 ? parseHex(digits) : undefined;
    if (colour && hex(colour) !== this.hex) this.args.onChange?.(colour);
    field.value = colour ? hex(colour).slice(1) : this.digits;
  };
  done = event => {
    if (event.key === 'Enter') event.target.blur();
  };
  static {
    setComponentTemplate(precompileTemplate("<div class=\"canon-colour-well\" ...attributes>\n\t<div class=\"canon-colour-well-swatch\" style={{this.swatchStyle}} {{press}}>\n\t\t<input type=\"color\" value={{this.hex}} aria-label={{if @label @label \"Colour\"}} {{on \"input\" this.picked}} />\n\t</div>\n\t<div class=\"canon-colour-well-cell\">\n\t\t{{#if @label}}\n\t\t\t<span class=\"canon-colour-well-label\">{{@label}}</span>\n\t\t{{/if}}\n\t\t<span class=\"canon-colour-well-field\">\n\t\t\t<span class=\"canon-colour-well-hash\" aria-hidden=\"true\">#</span>\n\t\t\t<input type=\"text\" value={{this.digits}} placeholder=\"000000\" maxlength=\"7\" spellcheck=\"false\" autocomplete=\"off\" autocapitalize=\"off\" aria-label={{if @label @label \"Hex\"}} {{on \"change\" this.typed}} {{on \"keydown\" this.done}} />\n\t\t</span>\n\t\t{{#if this.echo}}\n\t\t\t<span class=\"canon-colour-well-echo\">{{this.echo}}</span>\n\t\t{{/if}}\n\t</div>\n</div>", {
      strictMode: true,
      scope: () => ({
        press,
        on
      })
    }), this);
  }
}

export { CanonColourWell as default };
//# sourceMappingURL=canon-colour-well.js.map
