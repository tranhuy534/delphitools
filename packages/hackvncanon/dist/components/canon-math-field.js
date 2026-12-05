import "./canon-math-field.css"
import Component from '@glimmer/component';
import { tracked } from '@glimmer/tracking';
import { on } from '@ember/modifier';
import { modifier } from 'ember-modifier';
import press from '../modifiers/canon-press.js';
import CanonMathInput from './canon-math-input.js';
import CanonMathView from './canon-math-view.js';
import { layoutRow, Expression } from '../lib/math/expression.js';
import { canvasMetrics } from '../lib/math/measure.js';
import { Typesetter } from '../lib/math/typeset.js';
import '../tokens-a16WLreD.js';
import { Keyboard } from 'lucide-static';
import CanonIcon from './canon-icon.js';
import { precompileTemplate } from '@ember/template-compilation';
import { setComponentTemplate } from '@ember/component';
import templateOnly from '@ember/component/template-only';
import { g, i } from 'decorator-transforms/runtime-esm';

;

/** Opens a CanonMathField from outside it, as `field.edit(then:)` does. */class CanonMathFieldHandle {
  field;
  /** Opens the keypad sheet, then types `keys`. */
  edit = (keys = []) => this.field?.edit(keys);
}
const KeyboardIcon = setComponentTemplate(precompileTemplate("<CanonIcon @svg={{keyboard}} />", {
  strictMode: true,
  scope: () => ({
    CanonIcon,
    keyboard: Keyboard
  })
}), templateOnly());
/**
 * An expression typeset in a flush cell; a click opens the keypad sheet
 * (CanonMathField). `onChange` runs on every edit made there, `onCompletion`
 * when the sheet closes.
 */
class CanonMathField extends Component {
  static {
    g(this.prototype, "editing", [tracked], function () {
      return false;
    });
  }
  #editing = (i(this, "editing"), void 0);
  static {
    g(this.prototype, "pendingKeys", [tracked], function () {
      return [];
    });
  }
  #pendingKeys = (i(this, "pendingKeys"), void 0);
  static {
    g(this.prototype, "edited", [tracked]);
  }
  #edited = (i(this, "edited"), void 0);
  #button;
  constructor(owner, args) {
    super(owner, args);
    if (args.handle) args.handle.field = this;
  }
  /** The last edit, until the owner passes a different text. */
  get text() {
    const edited = this.edited;
    return edited && edited.over === this.args.text ? edited.text : this.args.text ?? '';
  }
  get variable() {
    return this.args.variable ?? 'x';
  }
  get box() {
    const shown = this.text || (this.args.placeholder ?? '');
    return layoutRow(new Typesetter(canvasMetrics, this.args.size ?? 22, 'result'), new Expression(shown, this.variable).root, {
      variable: this.variable
    });
  }
  get source() {
    return this.#button;
  }
  remember = button => {
    this.#button = button;
  };
  edit(keys = []) {
    if (this.editing) return;
    this.pendingKeys = keys;
    this.editing = true;
  }
  open = () => this.edit();
  changed = text => {
    this.edited = {
      text,
      over: this.args.text
    };
    this.args.onChange?.(text);
  };
  closed = text => {
    this.edited = {
      text,
      over: this.args.text
    };
    this.editing = false;
    this.args.onCompletion?.(text);
    this.#button?.focus({
      preventScroll: true
    });
  };
  willDestroy() {
    super.willDestroy();
    if (this.args.handle?.field === this) this.args.handle.field = undefined;
  }
  static {
    setComponentTemplate(precompileTemplate("<button type=\"button\" class=\"canon-math-field\n\t\t{{if this.editing \"canon-math-field--editing\"}}\" aria-label=\"Expression\" aria-haspopup=\"dialog\" {{press}} {{on \"click\" this.open}} {{remember this.remember}} ...attributes>\n\t<CanonMathView @box={{this.box}} @faint={{if this.text false true}} @label={{this.text}} />\n\t<span class=\"canon-math-field-glyph\"><KeyboardIcon /></span>\n</button>\n{{#if this.editing}}\n\t<CanonMathInput @text={{this.text}} @variable={{this.variable}} @keys={{this.pendingKeys}} @source={{this.source}} @onChange={{this.changed}} @onClose={{this.closed}} />\n{{/if}}", {
      strictMode: true,
      scope: () => ({
        press,
        on,
        remember,
        CanonMathView,
        KeyboardIcon,
        CanonMathInput
      })
    }), this);
  }
}
const remember = modifier((element, [keep]) => keep(element));

export { CanonMathFieldHandle, CanonMathField as default };
//# sourceMappingURL=canon-math-field.js.map
