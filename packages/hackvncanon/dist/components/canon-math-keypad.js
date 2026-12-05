import "./canon-math-keypad.css"
import Component from '@glimmer/component';
import { tracked, cached } from '@glimmer/tracking';
import { fn } from '@ember/helper';
import { htmlSafe } from '@ember/template';
import { modifier } from 'ember-modifier';
import CanonMathKey from './canon-math-key.js';
import CanonMathTabs from './canon-math-tabs.js';
import { opensSlot } from '../lib/math/expression.js';
import { keyHeights, labelShare, tabHeights, pages, spoken, menuScale, label, returnDelay, nameScale, glideSpring } from '../lib/math/keypad.js';
import { canvasMetrics } from '../lib/math/measure.js';
import { springEasing } from '../lib/motion.js';
import { Typesetter } from '../lib/math/typeset.js';
import '../tokens-a16WLreD.js';
import { Delete } from 'lucide-static';
import CanonIcon from './canon-icon.js';
import { precompileTemplate } from '@ember/template-compilation';
import { setComponentTemplate } from '@ember/component';
import templateOnly from '@ember/component/template-only';
import { g, i, n } from 'decorator-transforms/runtime-esm';

;

const DeleteIcon = setComponentTemplate(precompileTemplate("<CanonIcon @svg={{backspace}} />", {
  strictMode: true,
  scope: () => ({
    CanonIcon,
    backspace: Delete
  })
}), templateOnly());
/**
 * Maths keys on four swipeable pages (numbers and operators, functions,
 * calculus, letters and constants), with delete, clear and Done beside every
 * page. Hyperbolic and reciprocal trig sit in submenus. A slot key typed on a
 * later page returns to the numbers, since the slot usually takes a number
 * next.
 */
class CanonMathKeypad extends Component {
  static {
    g(this.prototype, "progress", [tracked], function () {
      return 0;
    });
  }
  #progress = (i(this, "progress"), void 0);
  static {
    g(this.prototype, "pageWidth", [tracked], function () {
      return 0;
    });
  }
  #pageWidth = (i(this, "pageWidth"), void 0);
  static {
    g(this.prototype, "menu", [tracked]);
  }
  #menu = (i(this, "menu"), void 0);
  #pager;
  #glide;
  #tracking = false;
  get variable() {
    return this.args.variable ?? 'x';
  }
  get keyHeight() {
    return this.args.short ? keyHeights.short : keyHeights.regular;
  }
  get labelSize() {
    return Math.round(this.keyHeight * labelShare);
  }
  get page() {
    return Math.min(Math.max(Math.round(this.progress), 0), 3);
  }
  get style() {
    return htmlSafe(`--canon-math-key-height: ${this.keyHeight}px; --canon-math-tab-height: ${this.args.short ? tabHeights.short : tabHeights.regular}px`);
  }
  /** Faces are set once per variable and key size. */
  get built() {
    const size = this.labelSize;
    return pages(this.variable).map((specs, page) => specs.map(spec => ({
      spec,
      face: spec.menu ? new Typesetter(canvasMetrics, size * menuScale).text(spec.menu.title) : label(spec.key, this.variable, size * spec.scale, canvasMetrics),
      label: spec.menu?.title ?? spoken(spec.key, this.variable),
      id: `${page}-${spec.x}-${spec.y}`,
      style: htmlSafe(`grid-column: ${spec.x + 1} / span ${spec.w}; grid-row: ${spec.y + 1} / span ${spec.h}; --canon-math-x: ${spec.x}; --canon-math-w: ${spec.w}`)
    })));
  }
  static {
    n(this.prototype, "built", [cached]);
  }
  get pages() {
    return this.built.map((keys, index) => {
      const offset = index - this.progress;
      return {
        keys,
        index,
        away: index !== this.page,
        style: htmlSafe(`--canon-math-offset-px: ${offset * this.pageWidth}px; --canon-math-lead: ${offset > 0 ? 1 : 0}; --canon-math-fade: ${1 - 0.7 * Math.min(1, Math.abs(offset))}`)
      };
    });
  }
  get clearFace() {
    return label({
      kind: 'clear'
    }, this.variable, this.labelSize * 0.9, canvasMetrics);
  }
  type = (key, page) => {
    this.closeMenu();
    this.args.onKey?.(key);
    if (page === 0 || !opensSlot(key)) return;
    window.setTimeout(() => {
      if (this.page !== page || this.#glide !== undefined || this.#tracking) return;
      this.show(0);
    }, returnDelay * 1000);
  };
  delete = () => this.args.onKey?.({
    kind: 'delete'
  });
  clear = () => this.args.onKey?.({
    kind: 'clear'
  });
  done = () => this.args.onDone?.();
  // MARK: paging
  show = index => {
    this.closeMenu();
    const pager = this.#pager;
    if (!pager) return;
    const width = pager.clientWidth;
    const target = Math.min(Math.max(index, 0), 3) * width;
    this.#stopGlide();
    if (width === 0 || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      pager.scrollLeft = target;
      return;
    }
    const from = pager.scrollLeft;
    const start = performance.now();
    const omega = 2 * Math.PI / glideSpring.response;
    const zeta = glideSpring.damping;
    const damped = omega * Math.sqrt(1 - zeta * zeta);
    pager.classList.add('canon-math-keypad-pager--gliding');
    const frame = now => {
      const t = (now - start) / 1000;
      const envelope = Math.exp(-zeta * omega * t);
      const x = target + (from - target) * envelope * (Math.cos(damped * t) + zeta * omega / damped * Math.sin(damped * t));
      if (t > 1.2 || t > 0.2 && Math.abs(x - target) < 0.3) {
        pager.scrollLeft = target;
        this.#stopGlide();
        return;
      }
      pager.scrollLeft = x;
      this.#glide = requestAnimationFrame(frame);
    };
    this.#glide = requestAnimationFrame(frame);
  };
  #stopGlide() {
    if (this.#glide !== undefined) cancelAnimationFrame(this.#glide);
    this.#glide = undefined;
    this.#pager?.classList.remove('canon-math-keypad-pager--gliding');
  }
  pager = modifier(pager => {
    this.#pager = pager;
    const scrolled = () => {
      const width = pager.clientWidth;
      if (width === 0) return;
      this.pageWidth = width;
      this.progress = pager.scrollLeft / width;
    };
    const down = () => {
      this.#tracking = true;
      this.#stopGlide();
    };
    const up = () => this.#tracking = false;
    const resize = new ResizeObserver(() => {
      if (this.#glide === undefined) pager.scrollLeft = this.page * pager.clientWidth;
      scrolled();
    });
    resize.observe(pager);
    pager.addEventListener('scroll', scrolled, {
      passive: true
    });
    pager.addEventListener('pointerdown', down);
    pager.addEventListener('wheel', down, {
      passive: true
    });
    pager.addEventListener('pointerup', up);
    pager.addEventListener('pointercancel', up);
    pager.addEventListener('scrollend', up);
    return () => {
      this.#stopGlide();
      resize.disconnect();
      pager.removeEventListener('scroll', scrolled);
      pager.removeEventListener('pointerdown', down);
      pager.removeEventListener('wheel', down);
      pager.removeEventListener('pointerup', up);
      pager.removeEventListener('pointercancel', up);
      pager.removeEventListener('scrollend', up);
    };
  });
  // MARK: submenu
  openMenu = (placed, page) => {
    const menu = placed.spec.menu;
    const anchor = this.#pager?.querySelector(`[data-canon-math-key="${placed.id}"]`);
    if (!menu || !anchor) return;
    const size = this.labelSize;
    this.menu = {
      keys: menu.keys.map(key => ({
        key,
        face: label(key, this.variable, size * nameScale, canvasMetrics),
        label: spoken(key, this.variable)
      })),
      family: placed.spec.family,
      page,
      anchor,
      cell: {
        width: Math.max(64, anchor.offsetWidth / 3 + 12),
        height: this.keyHeight
      }
    };
  };
  closeMenu = () => {
    this.menu = undefined;
  };
  get menuStyle() {
    const menu = this.menu;
    if (!menu) return undefined;
    const per = 3;
    const count = Math.ceil(menu.keys.length / per);
    return htmlSafe(`--canon-math-menu-cell: ${menu.cell.width}px; --canon-math-key-height: ${menu.cell.height}px; grid-template-rows: repeat(${count}, ${menu.cell.height}px)`);
  }
  /** Opens over its key, growing out of the key's top edge; a touch elsewhere or Escape closes it. */
  placeMenu = modifier((panel, [menu]) => {
    const root = panel.parentElement;
    const box = root.getBoundingClientRect();
    const anchor = menu.anchor.getBoundingClientRect();
    const width = panel.offsetWidth;
    const height = panel.offsetHeight;
    const midX = anchor.left + anchor.width / 2 - box.left;
    const left = Math.min(Math.max(midX - width / 2, 6), box.width - 6 - width);
    const top = anchor.top - box.top - height - 6;
    panel.style.insetInlineStart = `${left}px`;
    panel.style.insetBlockStart = `${top}px`;
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const dx = (midX - (left + width / 2)) * 0.6;
      const dy = (anchor.top - box.top - (top + height / 2)) * 0.6;
      panel.animate([{
        transform: `translate(${dx}px, ${dy}px) scale(0.4)`,
        opacity: 0
      }, {
        transform: 'none',
        opacity: 1
      }], {
        duration: 340,
        easing: springEasing(0.74)
      });
    }
    panel.querySelector('button')?.focus({
      preventScroll: true
    });
    const outside = event => {
      if (!panel.contains(event.target)) this.closeMenu();
    };
    const escape = event => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      this.closeMenu();
      menu.anchor.focus({
        preventScroll: true
      });
    };
    document.addEventListener('pointerdown', outside, true);
    document.addEventListener('keydown', escape, true);
    return () => {
      document.removeEventListener('pointerdown', outside, true);
      document.removeEventListener('keydown', escape, true);
    };
  });
  willDestroy() {
    super.willDestroy();
    this.#stopGlide();
  }
  static {
    setComponentTemplate(precompileTemplate("<div class=\"canon-math-keypad\" style={{this.style}} ...attributes>\n\t<CanonMathTabs @progress={{this.progress}} @onSelect={{this.show}} />\n\t<div class=\"canon-math-keypad-pager\" {{this.pager}}>\n\t\t{{#each this.pages key=\"index\" as |page|}}\n\t\t\t<div class=\"canon-math-keypad-page\" style={{page.style}} inert={{page.away}}>\n\t\t\t\t{{#each page.keys as |placed|}}\n\t\t\t\t\t{{#if placed.spec.menu}}\n\t\t\t\t\t\t<CanonMathKey @face={{placed.face}} @family={{placed.spec.family}} @label={{placed.label}} @menu={{true}} @onClick={{fn this.openMenu placed page.index}} style={{placed.style}} data-canon-math-key={{placed.id}} />\n\t\t\t\t\t{{else}}\n\t\t\t\t\t\t<CanonMathKey @face={{placed.face}} @family={{placed.spec.family}} @label={{placed.label}} @onClick={{fn this.type placed.spec.key page.index}} style={{placed.style}} data-canon-math-key={{placed.id}} />\n\t\t\t\t\t{{/if}}\n\t\t\t\t{{/each}}\n\t\t\t</div>\n\t\t{{/each}}\n\t</div>\n\t<div class=\"canon-math-keypad-spine\">\n\t\t<CanonMathKey @family=\"operation\" @label=\"Delete\" @repeats={{true}} @onClick={{this.delete}}><DeleteIcon /></CanonMathKey>\n\t\t<CanonMathKey @face={{this.clearFace}} @family=\"clear\" @label=\"Clear\" @onClick={{this.clear}} />\n\t\t<CanonMathKey class=\"canon-math-keypad-done\" @family=\"done\" @label=\"Done\" @onClick={{this.done}}>Done</CanonMathKey>\n\t</div>\n\t{{#if this.menu}}\n\t\t<div class=\"canon-math-submenu canon-math-key--{{this.menu.family}}\" role=\"menu\" style={{this.menuStyle}} {{this.placeMenu this.menu}}>\n\t\t\t{{#each this.menu.keys as |item|}}\n\t\t\t\t<CanonMathKey @face={{item.face}} @family={{this.menu.family}} @label={{item.label}} @onClick={{fn this.type item.key this.menu.page}} role=\"menuitem\" />\n\t\t\t{{/each}}\n\t\t</div>\n\t{{/if}}\n</div>", {
      strictMode: true,
      scope: () => ({
        CanonMathTabs,
        CanonMathKey,
        fn,
        DeleteIcon
      })
    }), this);
  }
}

export { CanonMathKeypad as default };
//# sourceMappingURL=canon-math-keypad.js.map
