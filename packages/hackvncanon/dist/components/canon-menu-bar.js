import "./canon-menu-bar.css"
import Component from '@glimmer/component';
import { tracked } from '@glimmer/tracking';
import { guidFor } from '@ember/object/internals';
import { fn } from '@ember/helper';
import { on } from '@ember/modifier';
import { modifier } from 'ember-modifier';
import CanonButton from './canon-button.js';
import CanonGrid from './canon-grid.js';
import { showMenu, CanonMenuList } from './canon-menu.js';
import { wrap } from '../lib/menu.js';
import { attach, hide } from '../lib/popover.js';
import '../tokens-a16WLreD.js';
import { precompileTemplate } from '@ember/template-compilation';
import { setComponentTemplate } from '@ember/component';
import { g, i } from 'decorator-transforms/runtime-esm';

;

/**
 * A row of flush cells, each opening a menu. While one is open, the
 * pointer over another cell or the inline arrow keys move to its menu, as
 * in the macOS menu bar. Give it an `aria-label`.
 */
class CanonMenuBar extends Component {
  id = `${guidFor(this)}-bar`;
  /** The cell in the tab order. */
  static {
    g(this.prototype, "current", [tracked], function () {
      return 0;
    });
  }
  #current = (i(this, "current"), void 0);
  static {
    g(this.prototype, "opened", [tracked]);
  }
  #opened = (i(this, "opened"), void 0);
  #root;
  get cells() {
    return this.args.menus.map((menu, index) => ({
      index,
      title: menu.title,
      current: index === this.current,
      open: index === this.opened
    }));
  }
  cell(index) {
    return this.#root?.querySelector(`[data-menu-cell="${index}"]`);
  }
  panel(index) {
    return this.#root?.querySelector(`#${this.id}-${index}`);
  }
  openPanel() {
    return this.#root?.querySelector(':scope > .canon-menu:popover-open');
  }
  setup = modifier(root => {
    this.#root = root;
    // Tab out of the bar closes its menu
    const focusout = event => {
      const next = event.relatedTarget;
      const open = this.openPanel();
      if (open && next instanceof Node && !root.contains(next)) hide(open);
    };
    root.addEventListener('focusout', focusout);
    return () => root.removeEventListener('focusout', focusout);
  });
  anchor = modifier((panel, [index]) => {
    const cell = panel.parentElement?.querySelector(`[data-menu-cell="${index}"]`);
    if (!cell) return;
    const detach = attach(panel, cell, {
      placement: 'bottom-start',
      invokes: true,
      haspopup: 'menu'
    });
    const toggle = event => {
      if (event.newState === 'open') this.opened = index;else if (this.opened === index) this.opened = undefined;
    };
    panel.addEventListener('toggle', toggle);
    return () => {
      panel.removeEventListener('toggle', toggle);
      detach();
    };
  });
  /** Focus a cell; if a menu is open, the cell's menu replaces it with focus left on the cell. */
  move(to) {
    const panel = this.panel(to);
    if (panel && this.openPanel()) showMenu(panel, 'none');
    this.cell(to)?.focus({
      preventScroll: true
    });
  }
  cellKey = (index, event) => {
    const count = this.args.menus.length;
    const rtl = event.currentTarget.matches(':dir(rtl)');
    const panel = this.panel(index);
    switch (event.key) {
      case rtl ? 'ArrowLeft' : 'ArrowRight':
        this.move(wrap(index, 1, count));
        break;
      case rtl ? 'ArrowRight' : 'ArrowLeft':
        this.move(wrap(index, -1, count));
        break;
      case 'Home':
        this.move(0);
        break;
      case 'End':
        this.move(count - 1);
        break;
      // Enter and Space would toggle through popovertarget and close an open menu
      case 'ArrowDown':
      case 'Enter':
      case ' ':
        if (panel) showMenu(panel, 'first');
        break;
      case 'ArrowUp':
        if (panel) showMenu(panel, 'last');
        break;
      default:
        return;
    }
    event.preventDefault();
  };
  hover = (index, event) => {
    if (event.pointerType === 'touch') return;
    const open = this.openPanel();
    if (open && open !== this.panel(index)) this.move(index);
  };
  focused = index => {
    this.current = index;
  };
  edge = (index, step) => {
    const to = wrap(index, step, this.args.menus.length);
    const panel = this.panel(to);
    if (panel) showMenu(panel, 'none');
    this.cell(to)?.focus({
      preventScroll: true
    });
  };
  select = (index, item) => this.args.onSelect?.(item, index);
  static {
    setComponentTemplate(precompileTemplate("<div class=\"canon-menu-bar\" role=\"menubar\" {{this.setup}} ...attributes>\n\t<CanonGrid class=\"canon-menu-bar-cells\">\n\t\t{{#each this.cells key=\"index\" as |cell|}}\n\t\t\t{{!-- the menubar parent is the root, through CanonGrid --}}\n\t\t\t{{!-- template-lint-disable require-context-role --}}\n\t\t\t<CanonButton class=\"canon-menu-bar-cell\n\t\t\t\t\t{{if cell.open \"canon-menu-bar-cell--open\"}}\" role=\"menuitem\" tabindex={{if cell.current \"0\" \"-1\"}} data-menu-cell={{cell.index}} @kind=\"cell\" @text={{cell.title}} {{on \"keydown\" (fn this.cellKey cell.index)}} {{on \"pointerenter\" (fn this.hover cell.index)}} {{on \"focus\" (fn this.focused cell.index)}} />\n\t\t{{/each}}\n\t</CanonGrid>\n\t{{#each @menus key=\"@index\" as |menu index|}}\n\t\t<CanonMenuList id=\"{{this.id}}-{{index}}\" @items={{menu.items}} @onSelect={{fn this.select index}} @onEdge={{fn this.edge index}} {{this.anchor index}} />\n\t{{/each}}\n</div>", {
      strictMode: true,
      scope: () => ({
        CanonGrid,
        CanonButton,
        on,
        fn,
        CanonMenuList
      })
    }), this);
  }
}

export { CanonMenuBar as default };
//# sourceMappingURL=canon-menu-bar.js.map
