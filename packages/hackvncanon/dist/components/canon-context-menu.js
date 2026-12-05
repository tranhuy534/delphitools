import "./canon-context-menu.css"
import Component from '@glimmer/component';
import { modifier } from 'ember-modifier';
import { CanonMenuList, showMenu } from './canon-menu.js';
import { attach, isOpen, afterPress } from '../lib/popover.js';
import '../tokens-a16WLreD.js';
import { precompileTemplate } from '@ember/template-compilation';
import { setComponentTemplate } from '@ember/component';

;

/**
 * A menu opened at the pointer by a secondary click in the area, or below
 * the focused element by Shift+F10 or the context menu key. Focus goes
 * back to where it was when the menu closes.
 */
class CanonContextMenu extends Component {
  #returnTo = null;
  setup = modifier(root => {
    // the last two children, after the consumer's block
    const panel = root.lastElementChild;
    const point = panel.previousElementSibling;
    const detach = attach(panel, point, {
      placement: 'bottom-start',
      gap: '0px',
      returnFocus: () => this.#returnTo
    });
    // client coordinates are physical, so left and top
    const openAt = (x, y) => {
      this.#returnTo = document.activeElement;
      point.style.left = `${x}px`;
      point.style.top = `${y}px`;
      showMenu(panel, 'first');
    };
    const below = element => {
      const box = element.getBoundingClientRect();
      openAt(element.matches(':dir(rtl)') ? box.right : box.left, box.bottom);
    };
    const contextmenu = event => {
      event.preventDefault();
      // the key already opened it, or the click is on the menu itself
      if (isOpen(panel)) return;
      // a context menu key the keydown did not see reports no position
      if (event.clientX === 0 && event.clientY === 0) below(event.target);else {
        const {
          clientX,
          clientY
        } = event;
        afterPress(event.buttons !== 0, () => openAt(clientX, clientY));
      }
    };
    const keydown = event => {
      const key = event.key === 'ContextMenu' || event.shiftKey && event.key === 'F10';
      if (!key || panel.contains(event.target)) return;
      event.preventDefault();
      below(event.target);
    };
    root.addEventListener('contextmenu', contextmenu);
    root.addEventListener('keydown', keydown);
    return () => {
      root.removeEventListener('contextmenu', contextmenu);
      root.removeEventListener('keydown', keydown);
      detach();
    };
  });
  select = item => this.args.onSelect?.(item);
  static {
    setComponentTemplate(precompileTemplate("<div class=\"canon-context-menu\" {{this.setup}} ...attributes>\n\t{{yield}}\n\t<span class=\"canon-context-menu-point\" aria-hidden=\"true\"></span>\n\t<CanonMenuList @items={{@items}} @onSelect={{this.select}} />\n</div>", {
      strictMode: true,
      scope: () => ({
        CanonMenuList
      })
    }), this);
  }
}

export { CanonContextMenu as default };
//# sourceMappingURL=canon-context-menu.js.map
