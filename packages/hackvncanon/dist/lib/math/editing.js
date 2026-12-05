import { tracked } from '@glimmer/tracking';
import { g, i } from 'decorator-transforms/runtime-esm';

/** An expression being edited, as tracked state shared by the editor, the keypad and the rail. */
class MathEditing {
  static {
    g(this.prototype, "version", [tracked], function () {
      return 0;
    });
  }
  #version = (i(this, "version"), void 0);
  /** The next layout morphs: true after a key, false after the caret is placed by pointer. */
  animates = false;
  constructor(expression, onChange) {
    this.expression = expression;
    this.onChange = onChange;
  }

  /** False when the key changed neither the text nor the caret. */
  apply = key => {
    const before = {
      text: this.expression.text,
      ...this.expression.caret
    };
    this.expression.apply(key);
    const {
      row,
      index
    } = this.expression.caret;
    const changed = this.expression.text !== before.text;
    if (!changed && row === before.row && index === before.index) return false;
    this.animates = true;
    this.version += 1;
    if (changed) this.onChange?.(this.expression.text);
    return true;
  };
  moveCaret(row, index) {
    const caret = this.expression.caret;
    if (caret.row === row && caret.index === index) return;
    this.expression.caret = {
      row,
      index
    };
    this.animates = false;
    this.version += 1;
  }
}

export { MathEditing };
//# sourceMappingURL=editing.js.map
