import Component from '@glimmer/component';
import { guidFor } from '@ember/object/internals';
import { hash } from '@ember/helper';
import { modifier } from 'ember-modifier';
import { panelFor, attach, hide } from '../lib/popover.js';
import '../tokens-a16WLreD.js';
import '../canon-popover-BYu6iRhy.js';
import { precompileTemplate } from '@ember/template-compilation';
import { setComponentTemplate } from '@ember/component';

/**
 * A panel anchored to the consumer's button. The button toggles it; a
 * click outside or Escape closes it, and focus inside goes back to the
 * button. Give the panel a role and a label (`role="dialog"
 * aria-label="…"`) and `autofocus` on what should take focus.
 */
class CanonPopover extends Component {
  id = `${guidFor(this)}-popover`;
  #panel;
  trigger = modifier(button => {
    const panel = panelFor(button, this.id);
    this.#panel = panel;
    return attach(panel, button, {
      placement: this.args.placement ?? 'bottom-start',
      invokes: true
    });
  });
  close = () => {
    if (this.#panel) hide(this.#panel);
  };
  static {
    setComponentTemplate(precompileTemplate("{{yield (hash trigger=this.trigger close=this.close) to=\"trigger\"}}\n<div id={{this.id}} class=\"canon-popover\" popover=\"auto\" ...attributes>\n\t{{yield (hash close=this.close) to=\"content\"}}\n</div>", {
      strictMode: true,
      scope: () => ({
        hash
      })
    }), this);
  }
}

export { CanonPopover as default };
//# sourceMappingURL=canon-popover.js.map
