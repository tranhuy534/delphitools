import "./canon-text-input.css"
import Component from '@glimmer/component';
import { tracked } from '@glimmer/tracking';
import CanonButton from './canon-button.js';
import CanonGrid from './canon-grid.js';
import CanonTextArea from './canon-text-area.js';
import '../tokens-a16WLreD.js';
import { Clipboard, Trash } from 'lucide-static';
import CanonIcon from './canon-icon.js';
import { precompileTemplate } from '@ember/template-compilation';
import { setComponentTemplate } from '@ember/component';
import templateOnly from '@ember/component/template-only';
import { g, i } from 'decorator-transforms/runtime-esm';

;

/** Seconds typing must pause before `onChange`. */const typingDelay = 0.4;
const PasteIcon = setComponentTemplate(precompileTemplate("<CanonIcon @svg={{clipboard}} />", {
  strictMode: true,
  scope: () => ({
    CanonIcon,
    clipboard: Clipboard
  })
}), templateOnly());
const TrashIcon = setComponentTemplate(precompileTemplate("<CanonIcon @svg={{trash}} />", {
  strictMode: true,
  scope: () => ({
    CanonIcon,
    trash: Trash
  })
}), templateOnly());
/** The input block of a text tool: a text area with Paste and Clear under it. */
class CanonTextInput extends Component {
  static {
    g(this.prototype, "text", [tracked], function () {
      return this.args.value ?? '';
    });
  }
  #text = (i(this, "text"), void 0);
  #timer;
  typed = text => {
    this.text = text;
    window.clearTimeout(this.#timer);
    this.#timer = window.setTimeout(() => this.args.onChange?.(this.text), typingDelay * 1000);
  };
  /** Text set from code reaches `onChange` at once. */
  setText(text) {
    window.clearTimeout(this.#timer);
    this.text = text;
    this.args.onChange?.(text);
  }
  paste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (!this.isDestroying) this.setText(text);
    } catch {
      return;
    }
  };
  clear = () => this.setText('');
  willDestroy() {
    super.willDestroy();
    window.clearTimeout(this.#timer);
  }
  static {
    setComponentTemplate(precompileTemplate("<div class=\"canon-text-input\" ...attributes>\n\t<CanonTextArea @value={{this.text}} @placeholder={{if @placeholder @placeholder \"Type or paste\"}} @height={{if @height @height 128}} @onChange={{this.typed}} aria-label={{if @label @label \"Input\"}} />\n\t<CanonGrid>\n\t\t<CanonButton @text=\"Paste\" @icon={{PasteIcon}} @onClick={{this.paste}} />\n\t\t<CanonButton @text=\"Clear\" @icon={{TrashIcon}} @disabled={{if this.text false true}} @onClick={{this.clear}} />\n\t</CanonGrid>\n</div>", {
      strictMode: true,
      scope: () => ({
        CanonTextArea,
        CanonGrid,
        CanonButton,
        PasteIcon,
        TrashIcon
      })
    }), this);
  }
}

export { CanonTextInput as default, typingDelay };
//# sourceMappingURL=canon-text-input.js.map
