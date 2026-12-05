import "./canon-grid.css"
import { modifier } from 'ember-modifier';
import { spans, balanced } from '../lib/grid.js';
import '../tokens-a16WLreD.js';
import { precompileTemplate } from '@ember/template-compilation';
import { setComponentTemplate } from '@ember/component';
import templateOnly from '@ember/component/template-only';

;

// iOS: insets 24, symbol padding 6, slack 8
const titleRoom = 38;
let measure;
function titleFits(button) {
  const title = button.querySelector('.canon-button-title');
  measure ??= document.createElement('canvas').getContext('2d');
  if (!title || !measure) return true;
  measure.font = getComputedStyle(title).font;
  const iconWidth = parseFloat(getComputedStyle(button).getPropertyValue('--canon-icon-inline')) || 0;
  return measure.measureText(title.textContent ?? '').width + iconWidth + titleRoom <= button.clientWidth;
}
const layout = modifier((grid, [columns]) => {
  const place = () => {
    // a popover or menu panel renders beside its trigger and is no cell
    const cells = [...grid.children].filter(child => !child.hasAttribute('popover'));
    const perRow = spans(cells.length, columns ?? cells.length);
    const widest = balanced(cells.length, columns ?? cells.length)[0] ?? 1;
    grid.style.setProperty('--canon-grid-columns', String(widest));
    cells.forEach((cell, i) => {
      const span = perRow[i] ?? 1;
      cell.style.gridColumn = span > 1 ? `span ${span}` : '';
    });
    fit();
  };
  // titles drop together
  const fit = () => {
    const tight = [...grid.children].some(cell => cell instanceof HTMLElement && cell.matches('[data-canon-fit]') && !titleFits(cell));
    grid.toggleAttribute('data-symbol-only', tight);
  };
  place();
  const children = new MutationObserver(place);
  children.observe(grid, {
    childList: true
  });
  const titles = new MutationObserver(fit);
  titles.observe(grid, {
    characterData: true,
    subtree: true
  });
  const size = new ResizeObserver(fit);
  size.observe(grid);
  void document.fonts?.ready.then(fit);
  return () => {
    children.disconnect();
    titles.disconnect();
    size.disconnect();
  };
});
/**
 * Equal cells divided by hairlines. Rows are balanced, so four cells at
 * three columns give two rows of two; the last cell of a short row spans the
 * rest. Filling buttons with a symbol all show the symbol alone when any
 * one title does not fit.
 */
const CanonGrid = setComponentTemplate(precompileTemplate("<div class=\"canon-grid {{if @boxed \"canon-grid--boxed\"}}\" {{layout @columns}} ...attributes>{{yield}}</div>", {
  strictMode: true,
  scope: () => ({
    layout
  })
}), templateOnly());

export { CanonGrid as default };
//# sourceMappingURL=canon-grid.js.map
