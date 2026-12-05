import "./canon-file-cell.css"
import Component from '@glimmer/component';
import { tracked } from '@glimmer/tracking';
import { on } from '@ember/modifier';
import { modifier } from 'ember-modifier';
import CanonButton from './canon-button.js';
import { splitForMiddle } from '../lib/files.js';
import '../tokens-a16WLreD.js';
import { precompileTemplate } from '@ember/template-compilation';
import { setComponentTemplate } from '@ember/component';
import { g, i } from 'decorator-transforms/runtime-esm';

;

/** File name beside a Choose cell. */class CanonFileCell extends Component {
  static {
    g(this.prototype, "file", [tracked]);
  }
  #file = (i(this, "file"), void 0); // ponytail: no clear(); re-render the cell to empty it
  input;
  get parts() {
    return this.file ? splitForMiddle(this.file.name) : undefined;
  }
  get head() {
    return this.parts?.[0];
  }
  get tail() {
    return this.parts?.[1];
  }
  keep = modifier(input => {
    this.input = input;
  });
  choose = () => this.input?.click();
  picked = event => {
    const input = event.target;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    this.file = file;
    this.args.onChange?.(file);
  };
  static {
    setComponentTemplate(precompileTemplate("<div class=\"canon-file-cell\" role=\"group\" aria-labelledby={{@labelledBy}} ...attributes>\n\t<span class=\"canon-file-cell-name\n\t\t\t{{unless this.parts \"canon-file-cell-name--none\"}}\">\n\t\t{{#if this.parts}}\n\t\t\t<span class=\"canon-file-cell-head\">{{this.head}}</span>\n\t\t\t<span class=\"canon-file-cell-tail\">{{this.tail}}</span>\n\t\t{{else}}\n\t\t\tNone\n\t\t{{/if}}\n\t</span>\n\t<CanonButton @kind=\"cell\" @text=\"Choose\" @disabled={{@disabled}} @onClick={{this.choose}} />\n\t{{!-- template-lint-disable require-input-label --}}\n\t<input type=\"file\" class=\"canon-file-cell-input\" accept={{@accept}} hidden {{this.keep}} {{on \"change\" this.picked}} />\n</div>", {
      strictMode: true,
      scope: () => ({
        CanonButton,
        on
      })
    }), this);
  }
}

export { CanonFileCell as default };
//# sourceMappingURL=canon-file-cell.js.map
