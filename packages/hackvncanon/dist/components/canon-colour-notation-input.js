import "./canon-colour-notation-input.css"
import Component from '@glimmer/component';
import { tracked } from '@glimmer/tracking';
import { on } from '@ember/modifier';
import CanonButton from './canon-button.js';
import CanonRule from './canon-rule.js';
import CanonTextCell from './canon-text-cell.js';
import { hex, parseColour, parseHex } from '../lib/colour.js';
import { Pipette } from '../lib/control-icons.js';
import '../tokens-a16WLreD.js';
import { precompileTemplate } from '@ember/template-compilation';
import { setComponentTemplate } from '@ember/component';
import { g, i } from 'decorator-transforms/runtime-esm';

;

/** Typed text is read after this pause, on Return, and when the field loses focus. */const typingPauseMs = 400;
/**
 * A colour typed in any notation beside an eyedropper cell. The eyedropper
 * is the browser's EyeDropper and is left out where the browser has none.
 */
class CanonColourNotationInput extends Component {
  static {
    g(this.prototype, "typed", [tracked]);
  }
  #typed = (i(this, "typed"), void 0); // the typed text holds until what is shown changes
  static {
    g(this.prototype, "fails", [tracked], function () {
      return false;
    });
  }
  #fails = (i(this, "fails"), void 0);
  #typing;
  #focused = false;
  hasEyedropper = 'EyeDropper' in window;
  get shown() {
    return this.args.text ?? (this.args.colour ? hex(this.args.colour) : '');
  }
  get value() {
    const {
      typed
    } = this;
    return typed && (this.#focused || typed.over === this.shown) ? typed.text : this.shown;
  }
  get failing() {
    return this.fails && this.value === this.typed?.text;
  }
  parse = text => {
    if (this.args.parse) return this.args.parse(text);
    const colour = parseColour(text);
    if (colour) this.args.onColour?.(colour);
    return colour !== undefined;
  };
  read = () => {
    window.clearTimeout(this.#typing);
    const text = this.typed?.text;
    if (text === undefined) return;
    this.fails = !this.parse(text) && text.trim() !== '';
  };
  type = text => {
    this.typed = {
      text,
      over: this.shown
    };
    this.fails = false;
    window.clearTimeout(this.#typing);
    this.#typing = window.setTimeout(this.read, typingPauseMs);
  };
  focus = () => {
    this.#focused = true;
  };
  leave = () => {
    this.#focused = false;
    this.read();
    if (this.typed) this.typed = {
      ...this.typed,
      over: this.shown
    };
  };
  pick = async () => {
    const {
      EyeDropper
    } = window;
    if (!EyeDropper) return;
    try {
      const {
        sRGBHex
      } = await new EyeDropper().open();
      const colour = parseHex(sRGBHex);
      if (colour) this.args.onColour?.(colour);
    } catch {
      // Escape closes the eyedropper with an AbortError
    }
  };
  willDestroy() {
    super.willDestroy();
    window.clearTimeout(this.#typing);
  }
  static {
    setComponentTemplate(precompileTemplate("<div class=\"canon-colour-notation-input\" ...attributes>\n\t<CanonTextCell class=\"canon-colour-notation-input-field\n\t\t\t{{if this.failing \"canon-colour-notation-input--fails\"}}\" @value={{this.value}} @placeholder={{if @placeholder @placeholder \"oklch(0.64 0.15 264)\"}} @onChange={{this.type}} spellcheck=\"false\" autocomplete=\"off\" autocapitalize=\"off\" aria-labelledby={{@labelledBy}} aria-label={{@label}} aria-invalid={{if this.failing \"true\"}} {{on \"focus\" this.focus}} {{on \"blur\" this.leave}} />\n\t{{#if this.hasEyedropper}}\n\t\t<CanonRule @vertical={{true}} />\n\t\t<CanonButton @kind=\"cell\" @icon={{Pipette}} @label=\"Colour\" @onClick={{this.pick}} />\n\t{{/if}}\n</div>", {
      strictMode: true,
      scope: () => ({
        CanonTextCell,
        on,
        CanonRule,
        CanonButton,
        Pipette
      })
    }), this);
  }
}

export { CanonColourNotationInput as default, typingPauseMs };
//# sourceMappingURL=canon-colour-notation-input.js.map
