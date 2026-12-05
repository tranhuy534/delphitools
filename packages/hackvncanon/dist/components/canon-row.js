import "./canon-row.css"
import Component from '@glimmer/component';
import { guidFor } from '@ember/object/internals';
import '../tokens-a16WLreD.js';
import { precompileTemplate } from '@ember/template-compilation';
import { setComponentTemplate } from '@ember/component';

;

/**
 * Label beside a control. A row too narrow for both puts the control below
 * the label.
 */
class CanonRow extends Component {
  titleId = `${guidFor(this)}-title`;
  get form() {
    return this.args.form ?? 'plain';
  }
  get showsIcon() {
    return this.args.icon !== undefined && this.form === 'plain';
  }
  static {
    setComponentTemplate(precompileTemplate("<div class=\"canon-row canon-row--{{this.form}}\" ...attributes>\n\t<div class=\"canon-row-label\">\n\t\t{{#if this.showsIcon}}\n\t\t\t<span class=\"canon-row-icon\" aria-hidden=\"true\">\n\t\t\t\t{{#let @icon as |Icon|}}{{#if Icon}}<Icon />{{/if}}{{/let}}\n\t\t\t</span>\n\t\t{{/if}}\n\t\t<div class=\"canon-row-text\">\n\t\t\t<span class=\"canon-row-title\" id={{this.titleId}}>{{@title}}</span>\n\t\t\t{{#if @detail}}\n\t\t\t\t<span class=\"canon-row-detail\">{{@detail}}</span>\n\t\t\t{{/if}}\n\t\t\t{{#if @sizingTitle}}\n\t\t\t\t<span class=\"canon-row-title canon-row-sizer\" aria-hidden=\"true\">{{@sizingTitle}}</span>\n\t\t\t{{/if}}\n\t\t</div>\n\t</div>\n\t{{#if (has-block)}}\n\t\t<div class=\"canon-row-control\">{{yield this.titleId}}</div>\n\t{{/if}}\n</div>", {
      strictMode: true
    }), this);
  }
}

export { CanonRow as default };
//# sourceMappingURL=canon-row.js.map
