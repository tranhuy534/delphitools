import "./canon-menu.css"
import Component from '@glimmer/component';
import { guidFor } from '@ember/object/internals';
import { fn, hash } from '@ember/helper';
import { on } from '@ember/modifier';
import { modifier } from 'ember-modifier';
import { Check as Check$1, ChevronRight as ChevronRight$1 } from 'lucide-static';
import CanonIcon from './canon-icon.js';
import CanonRule from './canon-rule.js';
import { isSeparator, menuRole, wrap, typeAheadMs, typeAhead } from '../lib/menu.js';
import { attach, hide, focusLeaves, panelFor, isOpen } from '../lib/popover.js';
import '../tokens-a16WLreD.js';
import '../canon-popover-BYu6iRhy.js';
import { precompileTemplate } from '@ember/template-compilation';
import { setComponentTemplate } from '@ember/component';
import templateOnly from '@ember/component/template-only';

;

const Check = setComponentTemplate(precompileTemplate("<CanonIcon @svg={{check}} />", {
  strictMode: true,
  scope: () => ({
    CanonIcon,
    check: Check$1
  })
}), templateOnly());
const ChevronRight = setComponentTemplate(precompileTemplate("<CanonIcon @svg={{chevronRight}} />", {
  strictMode: true,
  scope: () => ({
    CanonIcon,
    chevronRight: ChevronRight$1
  })
}), templateOnly());
// opened by our own code, which places focus itself
const claimed = new WeakSet();
function ownItems(panel) {
  return [...panel.children].filter(child => child instanceof HTMLElement && child.classList.contains('canon-menu-item'));
}
/** Opens a CanonMenuList panel if it is closed and focuses its first or last item, or leaves focus where it is. */
function showMenu(panel, focus) {
  if (!isOpen(panel)) {
    claimed.add(panel);
    panel.showPopover();
  }
  if (focus === 'none') return;
  const items = ownItems(panel);
  (focus === 'first' ? items[0] : items.at(-1))?.focus({
    preventScroll: true
  });
}
/**
 * The popover panel of a menu (role menu) that CanonMenu, CanonContextMenu
 * and CanonMenuBar open. The owner anchors it with `attach` and opens it
 * with its trigger or `showMenu`.
 */
class CanonMenuList extends Component {
  id = `${guidFor(this)}-list`;
  #panel;
  #typed = '';
  #typedAt = -Infinity;
  get rows() {
    return this.args.items.map((entry, index) => {
      if (isSeparator(entry)) return {
        index
      };
      const sub = !this.args.sub && entry.items?.length ? entry.items : undefined;
      const checkable = entry.kind === 'checkbox' || entry.kind === 'radio';
      return {
        index,
        item: entry,
        role: menuRole(entry),
        checked: checkable ? String(entry.checked === true) : undefined,
        sub,
        subId: sub ? `${this.id}-${index}` : undefined
      };
    });
  }
  /** A column for checks or icons when any item has one, so titles line up. */
  get checks() {
    return this.args.items.some(entry => entry.kind === 'checkbox' || entry.kind === 'radio');
  }
  get icons() {
    return this.args.items.some(entry => !isSeparator(entry) && entry.icon !== undefined);
  }
  setup = modifier(panel => {
    this.#panel = panel;
    const toggle = event => {
      if (event.newState !== 'open' || claimed.delete(panel)) return;
      if (!panel.contains(document.activeElement)) ownItems(panel)[0]?.focus({
        preventScroll: true
      });
    };
    panel.addEventListener('toggle', toggle);
    panel.addEventListener('keydown', this.keydown);
    panel.addEventListener('focusout', this.focusout);
    return () => {
      panel.removeEventListener('toggle', toggle);
      panel.removeEventListener('keydown', this.keydown);
      panel.removeEventListener('focusout', this.focusout);
    };
  });
  submenu = modifier((sub, [index]) => {
    const item = sub.parentElement?.querySelector(`:scope > [data-index="${index}"]`);
    if (!item) return;
    return attach(sub, item, {
      placement: 'right-start',
      invokes: true,
      gap: '0px'
    });
  });
  subPanel(row) {
    return row.subId ? this.#panel?.querySelector(`#${row.subId}`) ?? undefined : undefined;
  }
  select = item => {
    if (!this.args.sub && this.#panel) hide(this.#panel);
    this.args.onSelect(item);
  };
  activate = (row, event) => {
    if (row.sub) {
      // the item is the submenu's popovertarget; a second click must not close it
      event.preventDefault();
      const sub = this.subPanel(row);
      if (sub && !row.item?.disabled) showMenu(sub, 'first');
      return;
    }
    if (row.item && !row.item.disabled) this.select(row.item);
  };
  hover = (row, event) => {
    if (event.pointerType === 'touch' || !this.#panel) return;
    event.currentTarget.focus({
      preventScroll: true
    });
    for (const open of this.#panel.querySelectorAll(':scope > .canon-menu:popover-open')) if (open.id !== row.subId) open.hidePopover();
    const sub = this.subPanel(row);
    if (sub && !row.item?.disabled) showMenu(sub, 'none');
  };
  keydown = event => {
    const panel = event.currentTarget;
    const target = event.target;
    if (target.parentElement !== panel) return;
    const items = ownItems(panel);
    const at = items.indexOf(target);
    const row = this.rows[Number(target.dataset['index'])];
    const go = index => items[index]?.focus({
      preventScroll: true
    });
    const rtl = panel.matches(':dir(rtl)');
    const toEnd = rtl ? 'ArrowLeft' : 'ArrowRight';
    const toStart = rtl ? 'ArrowRight' : 'ArrowLeft';
    switch (event.key) {
      case 'ArrowDown':
        go(wrap(at, 1, items.length));
        break;
      case 'ArrowUp':
        go(wrap(at, -1, items.length));
        break;
      case 'Home':
        go(0);
        break;
      case 'End':
        go(items.length - 1);
        break;
      case toEnd:
        {
          const sub = row && this.subPanel(row);
          if (sub && !row?.item?.disabled) showMenu(sub, 'first');else this.args.onEdge?.(1);
          break;
        }
      case toStart:
        if (this.args.sub) hide(panel);else this.args.onEdge?.(-1);
        break;
      default:
        if (!this.typeAhead(event, items, at)) return;
    }
    event.preventDefault();
  };
  typeAhead(event, items, at) {
    const {
      key
    } = event;
    if (key.length !== 1 || key === ' ') return false;
    if (event.ctrlKey || event.metaKey || event.altKey) return false;
    this.#typed = event.timeStamp - this.#typedAt < typeAheadMs ? this.#typed + key : key;
    this.#typedAt = event.timeStamp;
    const titles = items.map(element => this.rows[Number(element.dataset['index'])]?.item?.title ?? '');
    const found = typeAhead(titles, this.#typed, at);
    if (found >= 0) items[found].focus({
      preventScroll: true
    });
    return true;
  }
  focusout = event => {
    if (this.args.sub) return;
    const panel = event.currentTarget;
    if (focusLeaves(panel, event)) hide(panel);
  };
  static {
    setComponentTemplate(precompileTemplate("<div id={{this.id}} class=\"canon-popover canon-menu\n\t\t{{if this.checks \"canon-menu--checks\"}}\n\t\t{{if this.icons \"canon-menu--icons\"}}\" popover=\"auto\" role=\"menu\" {{this.setup}} ...attributes>\n\t{{#each this.rows key=\"index\" as |row|}}\n\t\t{{#if row.item}}\n\t\t\t<button type=\"button\" class=\"canon-menu-item\n\t\t\t\t\t{{if row.item.destructive \"canon-menu-item--destructive\"}}\" role={{row.role}} tabindex=\"-1\" data-index={{row.index}} aria-checked={{row.checked}} aria-disabled={{if row.item.disabled \"true\"}} aria-haspopup={{if row.sub \"menu\"}} {{on \"click\" (fn this.activate row)}} {{on \"pointerenter\" (fn this.hover row)}}>\n\t\t\t\t<span class=\"canon-menu-item-check\" aria-hidden=\"true\">\n\t\t\t\t\t{{#if row.item.checked}}<Check />{{/if}}\n\t\t\t\t</span>\n\t\t\t\t<span class=\"canon-menu-item-icon\" aria-hidden=\"true\">\n\t\t\t\t\t{{#let row.item.icon as |Icon|}}{{#if Icon}}<Icon />{{/if}}{{/let}}\n\t\t\t\t</span>\n\t\t\t\t<span class=\"canon-menu-item-title\">{{row.item.title}}</span>\n\t\t\t\t{{#if row.item.shortcut}}\n\t\t\t\t\t<kbd class=\"canon-menu-item-shortcut\">{{row.item.shortcut}}</kbd>\n\t\t\t\t{{/if}}\n\t\t\t\t{{#if row.sub}}\n\t\t\t\t\t<span class=\"canon-menu-item-more\" aria-hidden=\"true\">\n\t\t\t\t\t\t<ChevronRight />\n\t\t\t\t\t</span>\n\t\t\t\t{{/if}}\n\t\t\t</button>\n\t\t\t{{#if row.sub}}\n\t\t\t\t<CanonMenuList id={{row.subId}} @items={{row.sub}} @sub={{true}} @onSelect={{this.select}} @onEdge={{@onEdge}} {{this.submenu row.index}} />\n\t\t\t{{/if}}\n\t\t{{else}}\n\t\t\t<CanonRule />\n\t\t{{/if}}\n\t{{/each}}\n</div>", {
      strictMode: true,
      scope: () => ({
        on,
        fn,
        Check,
        ChevronRight,
        CanonMenuList,
        CanonRule
      })
    }), this);
  }
}
/**
 * A dropdown menu opened by the consumer's button: a click, Enter or Space
 * opens it at the first item, the down and up arrows at the first and last.
 * Choosing an item closes it and reports the item.
 */
class CanonMenu extends Component {
  id = `${guidFor(this)}-menu`;
  trigger = modifier(button => {
    const panel = panelFor(button, this.id);
    const detach = attach(panel, button, {
      placement: this.args.placement ?? 'bottom-start',
      invokes: true,
      haspopup: 'menu'
    });
    const keydown = event => {
      if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
      event.preventDefault();
      showMenu(panel, event.key === 'ArrowDown' ? 'first' : 'last');
    };
    button.addEventListener('keydown', keydown);
    return () => {
      button.removeEventListener('keydown', keydown);
      detach();
    };
  });
  select = item => this.args.onSelect?.(item);
  static {
    setComponentTemplate(precompileTemplate("{{yield (hash trigger=this.trigger)}}\n<CanonMenuList id={{this.id}} @items={{@items}} @onSelect={{this.select}} ...attributes />", {
      strictMode: true,
      scope: () => ({
        hash,
        CanonMenuList
      })
    }), this);
  }
}

export { CanonMenuList, CanonMenu as default, showMenu };
//# sourceMappingURL=canon-menu.js.map
