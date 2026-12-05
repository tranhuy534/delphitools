import "./canon-drop-zone.css"
import Component from '@glimmer/component';
import { tracked } from '@glimmer/tracking';
import { on } from '@ember/modifier';
import { modifier } from 'ember-modifier';
import CanonButton from './canon-button.js';
import CanonGrid from './canon-grid.js';
import { Clipboard, Folder, Picture } from '../lib/control-icons.js';
import { accepts, stem } from '../lib/files.js';
import '../tokens-a16WLreD.js';
import { precompileTemplate } from '@ember/template-compilation';
import { setComponentTemplate } from '@ember/component';
import { g, i } from 'decorator-transforms/runtime-esm';

;

/**
 * Import area: a drop target over a flush bar of sources. Pasting while
 * focus is inside it imports too.
 */
class CanonDropZone extends Component {
  static {
    g(this.prototype, "over", [tracked], function () {
      return false;
    });
  }
  #over = (i(this, "over"), void 0);
  #depth = 0;
  input;
  get accept() {
    return this.args.accept ?? 'image/*';
  }
  get showsPaste() {
    return this.args.paste !== false;
  }
  keep = modifier(input => {
    this.input = input;
  });
  chooseFiles = () => this.input?.click();
  picked = event => {
    const input = event.target;
    const files = [...(input.files ?? [])];
    input.value = '';
    void this.deliver(files, false);
  };
  pasteImages = async () => {
    const blobs = [];
    try {
      for (const item of await navigator.clipboard.read()) {
        const type = item.types.find(t => t.startsWith('image/'));
        if (type) blobs.push(new File([await item.getType(type)], 'pasted', {
          type
        }));
      }
    } catch {
      return;
    }
    await this.deliver(blobs, true);
  };
  pasted = event => {
    const files = [...(event.clipboardData?.files ?? [])];
    if (files.length === 0) return;
    event.preventDefault();
    void this.deliver(files, true);
  };
  enter = event => {
    if (!event.dataTransfer?.types.includes('Files')) return;
    this.#depth += 1;
    this.over = true;
  };
  hover = event => {
    if (!event.dataTransfer?.types.includes('Files')) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = 'copy';
  };
  leave = () => {
    this.#depth = Math.max(0, this.#depth - 1);
    if (this.#depth === 0) this.over = false;
  };
  drop = event => {
    event.preventDefault();
    this.#depth = 0;
    this.over = false;
    void this.deliver([...(event.dataTransfer?.files ?? [])], false);
  };
  async deliver(all, pasted) {
    const matching = all.filter(file => accepts(file, this.accept));
    const files = this.args.multiple ? matching : matching.slice(0, 1);
    if (files.length === 0) return;
    const {
      onImages
    } = this.args;
    if (!onImages) {
      this.args.onFiles?.(files);
      return;
    }
    const decoded = await Promise.all(files.map(file => createImageBitmap(file, {
      imageOrientation: 'from-image'
    }).then(image => ({
      image,
      name: stem(file.name)
    }), () => undefined)));
    const images = decoded.filter(d => d !== undefined);
    if (images.length === 0) return;
    onImages(images.map(d => d.image), pasted ? [] : images.map(d => d.name));
  }
  static {
    setComponentTemplate(precompileTemplate("<div class=\"canon-drop-zone\" ...attributes {{on \"paste\" this.pasted}}>\n\t<div class=\"canon-drop-zone-target\n\t\t\t{{if this.over \"canon-drop-zone-target--over\"}}\" {{on \"dragenter\" this.enter}} {{on \"dragover\" this.hover}} {{on \"dragleave\" this.leave}} {{on \"drop\" this.drop}}>\n\t\t<span class=\"canon-drop-zone-icon\" aria-hidden=\"true\">\n\t\t\t{{#let (if @icon @icon Picture) as |Icon|}}<Icon />{{/let}}\n\t\t</span>\n\t\t<span class=\"canon-drop-zone-prompt\">{{@prompt}}</span>\n\t</div>\n\t<CanonGrid>\n\t\t<CanonButton @kind=\"cell\" @text=\"Files\" @icon={{Folder}} @onClick={{this.chooseFiles}} />\n\t\t{{#if this.showsPaste}}\n\t\t\t<CanonButton @kind=\"cell\" @text=\"Paste\" @icon={{Clipboard}} @onClick={{this.pasteImages}} />\n\t\t{{/if}}\n\t</CanonGrid>\n\t{{!-- template-lint-disable require-input-label --}}\n\t<input type=\"file\" accept={{this.accept}} multiple={{@multiple}} hidden {{this.keep}} {{on \"change\" this.picked}} />\n</div>", {
      strictMode: true,
      scope: () => ({
        on,
        Picture,
        CanonGrid,
        CanonButton,
        Folder,
        Clipboard
      })
    }), this);
  }
}

export { CanonDropZone as default };
//# sourceMappingURL=canon-drop-zone.js.map
