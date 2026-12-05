import Component from '@glimmer/component';
import { fn } from '@ember/helper';
import CanonButton from './canon-button.js';
import CanonGrid from './canon-grid.js';
import { Hold } from '../lib/hold.js';
import '../tokens-a16WLreD.js';
import { precompileTemplate } from '@ember/template-compilation';
import { setComponentTemplate } from '@ember/component';

/** Single selection from a flush grid of cells. */class CanonSegmented extends Component {
  hold = new Hold();
  get selected() {
    const {
      selected,
      items
    } = this.args;
    return this.hold.read(selected, items) ?? (selected === null ? -1 : selected ?? 0);
  }
  get cells() {
    return this.args.items.map((title, index) => ({
      index,
      title,
      icon: this.args.icons?.[index],
      selected: index === this.selected,
      disabled: this.args.disabled === true || (this.args.disabledIndices?.includes(index) ?? false)
    }));
  }
  pick = index => {
    if (index === this.selected) return;
    this.hold.set(index);
    this.args.onChange?.(index);
  };
  static {
    setComponentTemplate(precompileTemplate("<CanonGrid class=\"canon-segmented\" role=\"radiogroup\" @columns={{@columns}} @boxed={{@boxed}} ...attributes>\n\t{{#each this.cells as |cell|}}\n\t\t<CanonButton role=\"radio\" aria-checked={{if cell.selected \"true\" \"false\"}} @kind=\"segment\" @text={{if cell.icon \"\" cell.title}} @icon={{cell.icon}} @label={{cell.title}} @selected={{cell.selected}} @disabled={{cell.disabled}} @onClick={{fn this.pick cell.index}} />\n\t{{/each}}\n</CanonGrid>", {
      strictMode: true,
      scope: () => ({
        CanonGrid,
        CanonButton,
        fn
      })
    }), this);
  }
}

export { CanonSegmented as default };
//# sourceMappingURL=canon-segmented.js.map
