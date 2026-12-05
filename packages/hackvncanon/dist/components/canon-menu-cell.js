import Component from '@glimmer/component';
import { on } from '@ember/modifier';
import { ChevronsUpDown } from '../lib/control-icons.js';
import { Hold } from '../lib/hold.js';
import '../tokens-a16WLreD.js';
import '../canon-menu-cell-DM1fDCgS.js';
import { precompileTemplate } from '@ember/template-compilation';
import { setComponentTemplate } from '@ember/component';

/**
 * A flush cell that shows one choice and opens the system menu of all of
 * them: a native select laid invisibly over the cell.
 */
class CanonMenuCell extends Component {
  hold = new Hold();
  get selected() {
    return this.hold.read(this.args.selected) ?? this.args.selected;
  }
  get title() {
    const {
      selected
    } = this;
    return selected === undefined ? undefined : this.args.items[selected];
  }
  get placeholder() {
    return this.args.placeholder ?? '\u2014';
  }
  get blank() {
    return this.args.repicks === true || !this.title;
  }
  get options() {
    return this.args.items.map((title, index) => ({
      title,
      value: String(index),
      selected: !this.args.repicks && index === this.selected
    }));
  }
  pick = event => {
    const select = event.target;
    const index = Number(select.value);
    // a native select sends no change for the option it already holds
    if (this.args.repicks) select.value = '';else if (index === this.selected) return;
    this.hold.set(index);
    this.args.onChange?.(index);
  };
  static {
    setComponentTemplate(precompileTemplate("<div class=\"canon-menu-cell\n\t\t{{if @disabled \"canon-menu-cell--disabled\"}}\" ...attributes>\n\t<span class=\"canon-menu-cell-title\">{{if this.title this.title this.placeholder}}</span>\n\t<span class=\"canon-menu-cell-icon\" aria-hidden=\"true\"><ChevronsUpDown /></span>\n\t{{!-- template-lint-disable require-input-label --}}\n\t<select class=\"canon-menu-cell-select\" aria-labelledby={{@labelledBy}} aria-label={{@label}} disabled={{@disabled}} {{on \"change\" this.pick}}>\n\t\t{{#if this.blank}}\n\t\t\t<option value disabled selected hidden>{{if this.title this.title this.placeholder}}</option>\n\t\t{{/if}}\n\t\t{{#each this.options as |choice|}}\n\t\t\t<option value={{choice.value}} selected={{choice.selected}}>{{choice.title}}</option>\n\t\t{{/each}}\n\t</select>\n</div>", {
      strictMode: true,
      scope: () => ({
        ChevronsUpDown,
        on
      })
    }), this);
  }
}

export { CanonMenuCell as default };
//# sourceMappingURL=canon-menu-cell.js.map
