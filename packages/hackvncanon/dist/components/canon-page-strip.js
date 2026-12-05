import "./canon-page-strip.css"
import Component from '@glimmer/component';
import { tracked } from '@glimmer/tracking';
import { fn } from '@ember/helper';
import { on } from '@ember/modifier';
import { htmlSafe } from '@ember/template';
import { modifier } from 'ember-modifier';
import { afterPress, isOpen } from '../lib/popover.js';
import '../tokens-a16WLreD.js';
import { precompileTemplate } from '@ember/template-compilation';
import { setComponentTemplate } from '@ember/component';
import { g, i } from 'decorator-transforms/runtime-esm';

;

/** Height of a canvas holding the strip. */const pageStripHeight = 196;
const sheetOffset = 4;
const longPressMs = 500;
const dragType = 'application/x-canon-page';
const A4 = {
  width: 595,
  height: 842
};
// ponytail: covers about 2700 px of A4 at the canvas height; count by width if a strip outgrows it
const blankSheets = 24;
// farthest sheet first, so the nearer ones paint over it
function sheets(depth) {
  return Array.from({
    length: depth
  }, (_, k) => {
    const step = (depth - k) * sheetOffset;
    return htmlSafe(`translate: ${step}px ${-step}px`);
  });
}
function pct(value) {
  return `${Math.round(value * 10000) / 100}%`;
}
function paperStyle(page) {
  const {
    width,
    height
  } = page.size;
  const ratio = Math.max(width, 1) / Math.max(height, 1);
  const room = Math.min(page.depth ?? 0, 3) * sheetOffset;
  return htmlSafe(`--canon-page-ratio: ${ratio}; --canon-page-room: ${room}px`);
}
/** Top, right, bottom, left of a PDF rect as shares of the page, top-left origin. */
function inset(rect, page) {
  const {
    width,
    height
  } = page.size;
  return {
    top: (height - rect.y - rect.height) / height,
    left: rect.x / width,
    right: (width - rect.x - rect.width) / width,
    bottom: rect.y / height
  };
}
function isWhole(rect, page) {
  return !rect || rect.x === 0 && rect.y === 0 && rect.width === page.size.width && rect.height === page.size.height;
}
function matches(type, patterns) {
  return patterns.some(pattern => pattern.endsWith('/*') ? type.startsWith(pattern.slice(0, -1)) : type === pattern);
}
const register = modifier((element, [callback]) => {
  callback(element);
});
/**
 * Pages to scale in a sideways row, numbered, with an optional name under
 * each: drag to reorder, drop files in, a long-press menu, a tap that lights
 * a page, and sheets stacked behind a page that stands for several.
 */
class CanonPageStrip extends Component {
  static {
    g(this.prototype, "dropAt", [tracked]);
  }
  #dropAt = (i(this, "dropAt"), void 0);
  static {
    g(this.prototype, "menuItems", [tracked], function () {
      return [];
    });
  }
  #menuItems = (i(this, "menuItems"), void 0);
  #dragFrom;
  #press;
  #menu;
  get blankSheets() {
    const page = {
      size: this.args.pages[0]?.size ?? A4
    };
    return Array.from({
      length: blankSheets
    }, () => paperStyle(page));
  }
  get dropTypes() {
    return this.args.dropTypes ?? ['image/*'];
  }
  get cells() {
    const {
      pages,
      selected
    } = this.args;
    const count = pages.length;
    return pages.map((page, index) => {
      const area = inset(page.area ?? wholeRect(page), page);
      const placement = inset(page.placement ?? wholeRect(page), page);
      const quarter = ((page.turn ?? 0) / 90 % 4 + 4) % 4;
      const w = page.size.width;
      const h = page.size.height;
      const placed = page.placement ?? wholeRect(page);
      const sideways = quarter % 2 === 1;
      const picture = [`left: ${pct(placement.left + placed.width / w / 2)}`, `top: ${pct(placement.top + placed.height / h / 2)}`, `width: ${pct((sideways ? placed.height : placed.width) / w)}`, `height: ${pct((sideways ? placed.width : placed.height) / h)}`, `transform: translate(-50%, -50%) rotate(${quarter * 90}deg)`];
      return {
        page,
        index,
        number: index + 1,
        lit: index === selected,
        paperStyle: paperStyle(page),
        sheets: sheets(Math.min(page.depth ?? 0, 3)),
        clip: htmlSafe(`clip-path: inset(${pct(area.top)} ${pct(area.right)} ${pct(area.bottom)} ${pct(area.left)})`),
        pictureStyle: htmlSafe(picture.join('; ')),
        dashed: isWhole(page.area, page) ? undefined : htmlSafe(`inset: ${pct(area.top)} ${pct(area.right)} ${pct(area.bottom)} ${pct(area.left)}`),
        label: page.name ? `Page ${index + 1}, ${page.name}` : `Page ${index + 1}`,
        dropBefore: this.dropAt === index,
        dropAfter: this.dropAt === count && index === count - 1
      };
    });
  }
  select = index => this.args.onSelect?.(index);
  // keyboard reordering
  onKey = (index, event) => {
    if (!this.args.reorders || !event.altKey) return;
    const list = event.currentTarget.closest('ol');
    const rtl = list && getComputedStyle(list).direction === 'rtl';
    const forward = rtl ? 'ArrowLeft' : 'ArrowRight';
    const back = rtl ? 'ArrowRight' : 'ArrowLeft';
    const to = event.key === forward ? index + 1 : event.key === back ? index - 1 : NaN;
    if (Number.isNaN(to)) return;
    event.preventDefault();
    if (to < 0 || to >= this.args.pages.length) return;
    this.args.onMove?.(index, to);
    requestAnimationFrame(() => list?.querySelector(`[data-page-index="${to}"] .canon-page-strip-page`)?.focus());
  };
  onDragStart = (index, event) => {
    this.cancelPress();
    if (!this.args.reorders || !event.dataTransfer) {
      event.preventDefault();
      return;
    }
    this.#dragFrom = index;
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData(dragType, String(index));
    const paper = event.currentTarget.querySelector('.canon-page-strip-paper');
    if (paper) event.dataTransfer.setDragImage(paper, 0, 0);
  };
  onDragEnd = () => {
    this.#dragFrom = undefined;
    this.dropAt = undefined;
  };
  accepts(event) {
    const transfer = event.dataTransfer;
    if (!this.args.reorders || !transfer) return false;
    if (this.#dragFrom !== undefined) return true;
    if (!transfer.types.includes('Files')) return false;
    const types = [...transfer.items].filter(item => item.kind === 'file').map(item => item.type);
    return types.length === 0 || types.some(t => matches(t, this.dropTypes));
  }
  destination(list, x) {
    const rtl = getComputedStyle(list).direction === 'rtl';
    const items = [...list.querySelectorAll('[data-page-index]')];
    const index = items.findIndex(item => {
      const box = item.getBoundingClientRect();
      const middle = box.left + box.width / 2;
      return rtl ? x > middle : x < middle;
    });
    return index === -1 ? items.length : index;
  }
  onDragOver = event => {
    if (!this.accepts(event)) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = this.#dragFrom !== undefined ? 'move' : 'copy';
    const at = this.destination(event.currentTarget, event.clientX);
    if (at !== this.dropAt) this.dropAt = at;
  };
  onDragLeave = event => {
    const list = event.currentTarget;
    if (!list.contains(event.relatedTarget)) this.dropAt = undefined;
  };
  onDropFiles = event => {
    if (!this.accepts(event)) return;
    event.preventDefault();
    const destination = this.destination(event.currentTarget, event.clientX);
    const from = this.#dragFrom;
    this.onDragEnd();
    if (from !== undefined) {
      const to = Math.min(destination > from ? destination - 1 : destination, this.args.pages.length - 1);
      if (to !== from) this.args.onMove?.(from, to);
      return;
    }
    const files = [...(event.dataTransfer?.files ?? [])].filter(file => matches(file.type, this.dropTypes));
    if (files.length > 0) this.args.onDrop?.(destination, files);
  };
  openMenu(index, x, y, held) {
    const items = this.args.menu?.(index);
    const menu = this.#menu;
    if (!items?.length || !menu) return false;
    afterPress(held, () => {
      // a touch long press can also fire contextmenu
      if (isOpen(menu)) return;
      this.menuItems = items;
      menu.style.left = `${x}px`;
      menu.style.top = `${y}px`;
      menu.showPopover();
      requestAnimationFrame(() => menu.querySelector('[role=menuitem]')?.focus());
    });
    return true;
  }
  onContextMenu = (index, event) => {
    let {
      clientX: x,
      clientY: y
    } = event;
    // the context menu key reports no position
    if (x === 0 && y === 0) {
      const box = event.currentTarget.getBoundingClientRect();
      x = box.left;
      y = box.bottom;
    }
    if (this.openMenu(index, x, y, event.buttons !== 0)) event.preventDefault();
  };
  // template-lint forbids binding pointerdown; a touch long press starts there
  longPress = modifier((button, [index]) => {
    const start = event => {
      if (event.pointerType !== 'touch' || !this.args.menu) return;
      const {
        clientX: x,
        clientY: y
      } = event;
      this.cancelPress();
      this.#press = window.setTimeout(() => this.openMenu(index, x, y, true), longPressMs);
    };
    const ends = ['pointerup', 'pointercancel', 'pointerleave'];
    button.addEventListener('pointerdown', start);
    ends.forEach(type => button.addEventListener(type, this.cancelPress));
    return () => {
      this.cancelPress();
      button.removeEventListener('pointerdown', start);
      ends.forEach(type => button.removeEventListener(type, this.cancelPress));
    };
  });
  cancelPress = () => {
    window.clearTimeout(this.#press);
  };
  choose = item => {
    this.#menu?.hidePopover();
    item.action();
  };
  registerMenu = element => {
    this.#menu = element;
  };
  willDestroy() {
    super.willDestroy();
    this.cancelPress();
  }
  static {
    setComponentTemplate(precompileTemplate("<div class=\"canon-page-strip\" aria-hidden={{if @blank \"true\"}} ...attributes>\n\t{{#if @blank}}\n\t\t<ol class=\"canon-page-strip-list canon-page-strip-list--blank\">\n\t\t\t{{#each this.blankSheets as |style|}}\n\t\t\t\t<li class=\"canon-page-strip-cell\" style={{style}}>\n\t\t\t\t\t<span class=\"canon-page-strip-art\">\n\t\t\t\t\t\t<span class=\"canon-page-strip-stack\">\n\t\t\t\t\t\t\t<span class=\"canon-page-strip-paper canon-page-strip-paper--blank\"></span>\n\t\t\t\t\t\t</span>\n\t\t\t\t\t</span>\n\t\t\t\t</li>\n\t\t\t{{/each}}\n\t\t</ol>\n\t{{else if @pages.length}}\n\t\t<ol class=\"canon-page-strip-list\" {{on \"dragover\" this.onDragOver}} {{on \"dragleave\" this.onDragLeave}} {{on \"drop\" this.onDropFiles}}>\n\t\t\t{{#each this.cells as |cell|}}\n\t\t\t\t<li class=\"canon-page-strip-cell\n\t\t\t\t\t\t{{if cell.lit \"canon-page-strip-cell--lit\"}}\n\t\t\t\t\t\t{{if cell.dropBefore \"canon-page-strip-cell--drop-before\"}}\n\t\t\t\t\t\t{{if cell.dropAfter \"canon-page-strip-cell--drop-after\"}}\" style={{cell.paperStyle}} data-page-index={{cell.index}} draggable={{if @reorders \"true\"}} {{on \"dragstart\" (fn this.onDragStart cell.index)}} {{on \"dragend\" this.onDragEnd}}>\n\t\t\t\t\t<button type=\"button\" class=\"canon-page-strip-page\" aria-label={{cell.label}} aria-current={{if cell.lit \"true\"}} aria-haspopup={{if @menu \"menu\"}} aria-keyshortcuts={{if @reorders \"Alt+ArrowLeft Alt+ArrowRight\"}} {{on \"click\" (fn this.select cell.index)}} {{on \"keydown\" (fn this.onKey cell.index)}} {{on \"contextmenu\" (fn this.onContextMenu cell.index)}} {{this.longPress cell.index}}>\n\t\t\t\t\t\t<span class=\"canon-page-strip-art\">\n\t\t\t\t\t\t\t<span class=\"canon-page-strip-stack\">\n\t\t\t\t\t\t\t\t{{#each cell.sheets as |sheet|}}\n\t\t\t\t\t\t\t\t\t<span class=\"canon-page-strip-sheet\" style={{sheet}}></span>\n\t\t\t\t\t\t\t\t{{/each}}\n\t\t\t\t\t\t\t\t<span class=\"canon-page-strip-paper\">\n\t\t\t\t\t\t\t\t\t{{#if cell.page.picture}}\n\t\t\t\t\t\t\t\t\t\t<span class=\"canon-page-strip-clip\" style={{cell.clip}}>\n\t\t\t\t\t\t\t\t\t\t\t<img class=\"canon-page-strip-picture\" src={{cell.page.picture}} alt draggable=\"false\" style={{cell.pictureStyle}} />\n\t\t\t\t\t\t\t\t\t\t</span>\n\t\t\t\t\t\t\t\t\t{{/if}}\n\t\t\t\t\t\t\t\t\t{{#if cell.dashed}}\n\t\t\t\t\t\t\t\t\t\t<span class=\"canon-page-strip-area\" style={{cell.dashed}}></span>\n\t\t\t\t\t\t\t\t\t{{/if}}\n\t\t\t\t\t\t\t\t</span>\n\t\t\t\t\t\t\t</span>\n\t\t\t\t\t\t</span>\n\t\t\t\t\t\t<span class=\"canon-page-strip-number\n\t\t\t\t\t\t\t\t{{if cell.page.name \"canon-page-strip-number--named\"}}\">{{cell.number}}</span>\n\t\t\t\t\t\t{{#if cell.page.name}}\n\t\t\t\t\t\t\t<span class=\"canon-page-strip-name\">{{cell.page.name}}</span>\n\t\t\t\t\t\t{{/if}}\n\t\t\t\t\t</button>\n\t\t\t\t</li>\n\t\t\t{{/each}}\n\t\t</ol>\n\t{{else}}\n\t\t<p class=\"canon-page-strip-empty\">{{if @empty @empty \"Pages\"}}</p>\n\t{{/if}}\n\t<div class=\"canon-page-strip-menu\" popover=\"auto\" role=\"menu\" {{register this.registerMenu}}>\n\t\t{{#each this.menuItems as |item|}}\n\t\t\t<button type=\"button\" role=\"menuitem\" class=\"canon-page-strip-menu-item\n\t\t\t\t\t{{if item.destructive \"canon-page-strip-menu-item--destructive\"}}\" {{on \"click\" (fn this.choose item)}}>{{item.title}}</button>\n\t\t{{/each}}\n\t</div>\n</div>", {
      strictMode: true,
      scope: () => ({
        on,
        fn,
        register
      })
    }), this);
  }
}
function wholeRect(page) {
  return {
    x: 0,
    y: 0,
    width: page.size.width,
    height: page.size.height
  };
}

export { CanonPageStrip as default, pageStripHeight };
//# sourceMappingURL=canon-page-strip.js.map
