import "./canon-math-editor.css"
import Component from '@glimmer/component';
import { modifier } from 'ember-modifier';
import { MathMorph } from '../lib/math/draw.js';
import { capture } from '../lib/motion.js';
import { layoutRow } from '../lib/math/expression.js';
import { canvasMetrics } from '../lib/math/measure.js';
import { keyed } from '../lib/math/morph.js';
import { Typesetter } from '../lib/math/typeset.js';
import '../tokens-a16WLreD.js';
import '../canon-math-view-GQTChV6i.js';
import { precompileTemplate } from '@ember/template-compilation';
import { setComponentTemplate } from '@ember/component';

;

const padding = 16;
const blinkSeconds = 0.53;
/** Seconds of holding before the caret follows the pointer. */
const dragDelay = 0.22;
/** Distance to a caret line; vertical distance counts double, so a tap picks its own line of a fraction. */
function distance(rect, x, y) {
  const dy = y < rect.y ? rect.y - y : Math.max(0, y - (rect.y + rect.height));
  const dx = x < rect.x ? rect.x - x : Math.max(0, x - (rect.x + rect.width));
  return dx + dy * 2;
}
function still() {
  return matchMedia('(prefers-reduced-motion: reduce)').matches;
}
/**
 * The expression being edited, typeset, with a blinking caret. A tap moves
 * the caret to the nearest place; held, the caret follows the pointer.
 */
class CanonMathEditor extends Component {
  get box() {
    const {
      editing
    } = this.args;
    void editing.version;
    const e = editing.expression;
    return layoutRow(new Typesetter(canvasMetrics, this.args.size ?? 30, 'result'), e.root, {
      caret: e.caret.row,
      variable: e.variable
    });
  }
  get text() {
    void this.args.editing.version;
    return this.args.editing.expression.text;
  }
  draw = modifier((scroller, [box]) => {
    const content = scroller.firstElementChild;
    const group = content.querySelector('g');
    const caret = content.querySelector('.canon-math-editor-caret');
    const morph = morphs.get(group) ?? new MathMorph(group);
    morphs.set(group, morph);
    const {
      editing
    } = this.args;
    content.style.minInlineSize = `${Math.ceil(box.width + padding * 2 + 2)}px`;
    content.style.minBlockSize = `${Math.ceil(box.height + padding * 2)}px`;
    let height = -1;
    const origin = () => ({
      x: padding,
      y: (content.clientHeight - box.height) / 2 + box.ascent
    });
    const place = animated => {
      height = content.clientHeight;
      const o = origin();
      morph.show(keyed(box.atoms, 'edit', atom => ({
        atom,
        frame: {
          ...atom.frame,
          x: atom.frame.x + o.x,
          y: atom.frame.y + o.y
        },
        alpha: 1
      })), animated);
      const {
        row,
        index
      } = editing.expression.caret;
      const stop = box.carets.find(c => c.row === row && c.index === index);
      const r = stop?.rect ?? {
        x: 0,
        y: 0,
        width: 0,
        height: 0
      };
      const rect = r.width > 0 ? {
        ...r,
        x: r.x + o.x,
        y: r.y + o.y
      } : {
        ...r,
        x: r.x + o.x - 1,
        y: r.y + o.y,
        width: 2
      };
      caret.style.insetInlineStart = `${rect.x}px`;
      caret.style.insetBlockStart = `${rect.y}px`;
      caret.style.inlineSize = `${rect.width}px`;
      caret.style.blockSize = `${rect.height}px`;
      caret.classList.toggle('canon-math-editor-caret--slot', rect.width > 2);
      caret.getAnimations().forEach(a => a.cancel());
      if (!still()) caret.animate([{
        opacity: 1
      }, {
        opacity: 0
      }], {
        duration: blinkSeconds * 2000,
        easing: 'steps(2, jump-none)',
        iterations: Infinity
      });
      const left = rect.x - 24;
      const right = rect.x + rect.width + 24;
      if (left < scroller.scrollLeft) scroller.scrollTo({
        left,
        behavior: animated ? 'smooth' : 'auto'
      });else if (right > scroller.scrollLeft + scroller.clientWidth) scroller.scrollTo({
        left: right - scroller.clientWidth,
        behavior: animated ? 'smooth' : 'auto'
      });
    };
    place(editing.animates && group.childElementCount > 0);
    editing.animates = false;
    const resize = new ResizeObserver(() => {
      if (content.clientHeight !== height) place(false);
    });
    resize.observe(content);
    let hold;
    let following = false;
    let dragX;
    const moveCaret = event => {
      const bounds = content.getBoundingClientRect();
      const zoom = content.offsetWidth / (bounds.width || 1);
      const o = origin();
      const x = (event.clientX - bounds.left) * zoom - o.x;
      const y = (event.clientY - bounds.top) * zoom - o.y;
      let best;
      for (const stop of box.carets) if (!best || distance(stop.rect, x, y) < distance(best.rect, x, y)) best = stop;
      if (best) editing.moveCaret(best.row, best.index);
    };
    const down = event => {
      if (event.button !== 0) return;
      capture(scroller, event.pointerId);
      moveCaret(event);
      following = event.pointerType === 'mouse';
      dragX = event.clientX;
      window.clearTimeout(hold);
      hold = window.setTimeout(() => following = true, dragDelay * 1000);
    };
    const move = event => {
      if (dragX === undefined) return;
      if (following) {
        moveCaret(event);
        return;
      }
      scroller.scrollLeft -= event.clientX - dragX;
      dragX = event.clientX;
      window.clearTimeout(hold);
    };
    const up = () => {
      window.clearTimeout(hold);
      following = false;
      dragX = undefined;
    };
    scroller.addEventListener('pointerdown', down);
    scroller.addEventListener('pointermove', move);
    scroller.addEventListener('pointerup', up);
    scroller.addEventListener('pointercancel', up);
    scroller.addEventListener('lostpointercapture', up);
    return () => {
      resize.disconnect();
      window.clearTimeout(hold);
      scroller.removeEventListener('pointerdown', down);
      scroller.removeEventListener('pointermove', move);
      scroller.removeEventListener('pointerup', up);
      scroller.removeEventListener('pointercancel', up);
      scroller.removeEventListener('lostpointercapture', up);
    };
  });
  static {
    setComponentTemplate(precompileTemplate("<div class=\"canon-math-editor\" role=\"textbox\" aria-label=\"Expression\" aria-readonly=\"true\" {{this.draw this.box}} ...attributes>\n\t<div class=\"canon-math-editor-content\">\n\t\t<svg aria-hidden=\"true\"><g></g></svg>\n\t\t<span class=\"canon-math-editor-caret\"></span>\n\t</div>\n\t<span class=\"canon-math-editor-text\">{{this.text}}</span>\n</div>", {
      strictMode: true
    }), this);
  }
}
const morphs = new WeakMap();

export { blinkSeconds, CanonMathEditor as default, dragDelay, padding };
//# sourceMappingURL=canon-math-editor.js.map
