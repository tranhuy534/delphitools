import "./canon-code-block.css"
import Component from '@glimmer/component';
import { tracked } from '@glimmer/tracking';
import { on } from '@ember/modifier';
import { service } from '@ember/service';
import { htmlSafe } from '@ember/template';
import press from '../modifiers/canon-press.js';
import { flashSeconds } from './canon-button.js';
import '../tokens-a16WLreD.js';
import { Copy, Check } from 'lucide-static';
import CanonIcon from './canon-icon.js';
import { precompileTemplate } from '@ember/template-compilation';
import { setComponentTemplate } from '@ember/component';
import templateOnly from '@ember/component/template-only';
import { g, i } from 'decorator-transforms/runtime-esm';

;

const CopyIcon = setComponentTemplate(precompileTemplate("<CanonIcon @svg={{copy}} />", {
  strictMode: true,
  scope: () => ({
    CanonIcon,
    copy: Copy
  })
}), templateOnly());
const CheckIcon = setComponentTemplate(precompileTemplate("<CanonIcon @svg={{check}} />", {
  strictMode: true,
  scope: () => ({
    CanonIcon,
    check: Check
  })
}), templateOnly());
/** Monospaced, selectable code with a copy button. Lines do not wrap; the block scrolls sideways. */
class CanonCodeBlock extends Component {
  static {
    g(this.prototype, "toast", [service('canon-toast')]);
  }
  #toast = (i(this, "toast"), void 0);
  static {
    g(this.prototype, "copied", [tracked], function () {
      return false;
    });
  }
  #copied = (i(this, "copied"), void 0);
  #timer;
  get style() {
    const {
      maxHeight
    } = this.args;
    return maxHeight === undefined ? undefined : htmlSafe(`max-block-size: ${maxHeight}px`);
  }
  copy = async () => {
    try {
      await this.toast.write(this.args.code);
    } catch {
      return;
    }
    if (this.isDestroying) return;
    this.copied = true;
    window.clearTimeout(this.#timer);
    this.#timer = window.setTimeout(() => {
      this.copied = false;
    }, flashSeconds * 1000);
  };
  willDestroy() {
    super.willDestroy();
    window.clearTimeout(this.#timer);
  }
  static {
    setComponentTemplate(precompileTemplate("<div class=\"canon-code-block\n\t\t{{if @language \"canon-code-block--titled\"}}\" ...attributes>\n\t<div class=\"canon-code-block-bar\">\n\t\t{{#if @language}}\n\t\t\t<span class=\"canon-code-block-language\">{{@language}}</span>\n\t\t{{/if}}\n\t\t<button type=\"button\" class=\"canon-code-block-copy\n\t\t\t\t{{if this.copied \"canon-code-block-copy--copied\"}}\" aria-label=\"Copy code\" {{press}} {{on \"click\" this.copy}}>\n\t\t\t{{#if this.copied}}<CheckIcon />{{else}}<CopyIcon />{{/if}}\n\t\t</button>\n\t</div>\n\t<pre class=\"canon-code-block-code\" tabindex=\"0\" style={{this.style}}>{{@code}}</pre>\n</div>", {
      strictMode: true,
      scope: () => ({
        press,
        on,
        CheckIcon,
        CopyIcon
      })
    }), this);
  }
}

export { CanonCodeBlock as default };
//# sourceMappingURL=canon-code-block.js.map
