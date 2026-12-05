import "./canon-dual-list.css"
import Component from '@glimmer/component';
import { tracked } from '@glimmer/tracking';
import { fn } from '@ember/helper';
import { on } from '@ember/modifier';
import { guidFor } from '@ember/object/internals';
import { htmlSafe } from '@ember/template';
import CanonButton from './canon-button.js';
import CanonGrid from './canon-grid.js';
import CanonHeading from './canon-heading.js';
import press from '../modifiers/canon-press.js';
import '../tokens-a16WLreD.js';
import { precompileTemplate } from '@ember/template-compilation';
import { setComponentTemplate } from '@ember/component';
import { g, i } from 'decorator-transforms/runtime-esm';

;

/** Two columns with one selection between them; the right column can be reordered. */class CanonDualList extends Component {
  static {
    g(this.prototype, "picked", [tracked]);
  }
  #picked = (i(this, "picked"), void 0);
  id = guidFor(this);
  /** The pick, while its item is still on that side. */
  get selection() {
    const {
      picked
    } = this;
    if (!picked) return undefined;
    const items = picked.side === 'left' ? this.args.left : this.args.right;
    return items.some(item => item.id === picked.id) ? picked : undefined;
  }
  get selectedSide() {
    return this.selection?.side;
  }
  get rightIndex() {
    const {
      selection
    } = this;
    return selection?.side === 'right' ? this.args.right.findIndex(item => item.id === selection.id) : -1;
  }
  get style() {
    return htmlSafe(`--canon-dual-list-height: ${this.args.listHeight ?? 240}px`);
  }
  rows(side) {
    const items = side === 'left' ? this.args.left : this.args.right;
    return items.map(item => ({
      item,
      side,
      selected: this.selection?.side === side && this.selection.id === item.id
    }));
  }
  get leftRows() {
    return this.rows('left');
  }
  get rightRows() {
    return this.rows('right');
  }
  select = (side, id) => {
    this.picked = {
      side,
      id
    };
  };
  move = side => {
    const {
      selection
    } = this;
    if (selection?.side !== side) return;
    this.picked = {
      side: side === 'left' ? 'right' : 'left',
      id: selection.id
    };
    (side === 'left' ? this.args.onMoveRight : this.args.onMoveLeft)?.(selection.id);
  };
  reorder = delta => {
    const {
      selection
    } = this;
    if (selection?.side === 'right') this.args.onReorder?.(selection.id, delta);
  };
  static {
    setComponentTemplate(precompileTemplate("<div class=\"canon-dual-list\" style={{this.style}} ...attributes>\n\t<div class=\"canon-dual-list-columns\">\n\t\t{{#each (array this.leftRows this.rightRows) as |rows index|}}\n\t\t\t<div class=\"canon-dual-list-column\">\n\t\t\t\t<CanonHeading id=\"{{this.id}}-{{index}}\" @text={{if index @rightTitle @leftTitle}} />\n\t\t\t\t<div class=\"canon-dual-list-items\" role=\"group\" aria-labelledby=\"{{this.id}}-{{index}}\">\n\t\t\t\t\t{{#each rows as |row|}}\n\t\t\t\t\t\t<button type=\"button\" class=\"canon-dual-list-item\n\t\t\t\t\t\t\t\t{{if row.selected \"canon-dual-list-item--selected\"}}\" aria-pressed={{if row.selected \"true\" \"false\"}} {{press}} {{on \"click\" (fn this.select row.side row.item.id)}}>\n\t\t\t\t\t\t\t<span class=\"canon-dual-list-name\">{{row.item.name}}</span>\n\t\t\t\t\t\t\t{{#if row.item.caption}}\n\t\t\t\t\t\t\t\t<span class=\"canon-dual-list-caption\">{{row.item.caption}}</span>\n\t\t\t\t\t\t\t{{/if}}\n\t\t\t\t\t\t</button>\n\t\t\t\t\t{{/each}}\n\t\t\t\t</div>\n\t\t\t</div>\n\t\t{{/each}}\n\t</div>\n\t<CanonGrid>\n\t\t<CanonButton @kind=\"cell\" @text=\"Show\" @disabled={{notEq this.selectedSide \"left\"}} @onClick={{fn this.move \"left\"}} />\n\t\t<CanonButton @kind=\"cell\" @text=\"Hide\" @disabled={{notEq this.selectedSide \"right\"}} @onClick={{fn this.move \"right\"}} />\n\t\t<CanonButton @kind=\"cell\" @text=\"Up\" @disabled={{lessThan this.rightIndex 1}} @onClick={{fn this.reorder -1}} />\n\t\t<CanonButton @kind=\"cell\" @text=\"Down\" @disabled={{isLast this.rightIndex @right.length}} @onClick={{fn this.reorder 1}} />\n\t</CanonGrid>\n</div>", {
      strictMode: true,
      scope: () => ({
        array,
        CanonHeading,
        press,
        on,
        fn,
        CanonGrid,
        CanonButton,
        notEq,
        lessThan,
        isLast
      })
    }), this);
  }
}
function array(...items) {
  return items;
}
function notEq(a, b) {
  return a !== b;
}
function lessThan(a, b) {
  return a < b;
}
function isLast(index, count) {
  return index < 0 || index >= count - 1;
}

export { CanonDualList as default };
//# sourceMappingURL=canon-dual-list.js.map
