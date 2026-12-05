import "./canon-text-output.css"
import Component from '@glimmer/component';
import { service } from '@ember/service';
import CanonButton from './canon-button.js';
import CanonEmptyRow from './canon-empty-row.js';
import CanonGrid from './canon-grid.js';
import CanonHeading from './canon-heading.js';
import CanonRows from './canon-rows.js';
import '../tokens-a16WLreD.js';
import { Copy, Share } from 'lucide-static';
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
const ShareIcon = setComponentTemplate(precompileTemplate("<CanonIcon @svg={{share}} />", {
  strictMode: true,
  scope: () => ({
    CanonIcon,
    share: Share
  })
}), templateOnly());
/** Hands a text file to the system share sheet, or downloads it where there is none. */
async function shareText(text, fileName) {
  const file = new File([text], fileName, {
    type: 'text/plain'
  });
  if (typeof navigator.share === 'function') {
    const data = navigator.canShare?.({
      files: [file]
    }) ? {
      files: [file]
    } : {
      text
    };
    try {
      await navigator.share(data);
    } catch {
      // dismissed
    }
    return;
  }
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
}
/** The output block of a text tool: a heading, the converted text, and Share beside Copy. */
class CanonTextOutput extends Component {
  static {
    g(this.prototype, "toast", [service('canon-toast')]);
  }
  #toast = (i(this, "toast"), void 0);
  get blank() {
    return this.args.text.trim() === '';
  }
  copy = () => {
    this.toast.write(this.args.text).catch(() => undefined);
  };
  share = () => shareText(this.args.text, this.args.fileName);
  static {
    setComponentTemplate(precompileTemplate("<CanonRows class=\"canon-text-output\" @framed={{true}} ...attributes>\n\t<CanonHeading @text={{@heading}} />\n\t{{#unless this.blank}}\n\t\t<div class=\"canon-text-output-text\">\n\t\t\t{{~#if (has-block)}}{{yield}}{{else}}{{@text}}{{/if~}}\n\t\t</div>\n\t{{/unless}}\n\t{{#if this.blank}}\n\t\t{{#unless @busy}}\n\t\t\t<CanonEmptyRow @text={{if @empty @empty \"None\"}} />\n\t\t{{/unless}}\n\t{{/if}}\n\t{{yield to=\"extra\"}}\n\t<CanonGrid>\n\t\t<CanonButton @text=\"Share\" @icon={{ShareIcon}} @disabled={{this.blank}} @onClick={{this.share}} />\n\t\t<CanonButton @text=\"Copy\" @icon={{CopyIcon}} @iconStyle=\"oversized\" @kind=\"primary\" @disabled={{this.blank}} @flashesCopied={{true}} @onClick={{this.copy}} />\n\t</CanonGrid>\n</CanonRows>", {
      strictMode: true,
      scope: () => ({
        CanonRows,
        CanonHeading,
        CanonEmptyRow,
        CanonGrid,
        CanonButton,
        ShareIcon,
        CopyIcon
      })
    }), this);
  }
}

export { CanonTextOutput as default, shareText };
//# sourceMappingURL=canon-text-output.js.map
