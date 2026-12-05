import "./canon-figure.css"
import { htmlSafe } from '@ember/template';
import { modifier } from 'ember-modifier';
import { leadingNumber, changedFromEnd } from '../lib/figure.js';
import '../tokens-a16WLreD.js';
import { precompileTemplate } from '@ember/template-compilation';
import { setComponentTemplate } from '@ember/component';
import templateOnly from '@ember/component/template-only';

;

const rollMs = 350;
const previous = new WeakMap();
function still() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
/** Rebuilds the characters; changed ones roll in the direction the number moved. */
const roll = modifier((element, [text, animated]) => {
  const before = previous.get(element);
  previous.set(element, text);
  element.replaceChildren(...[...text].map(char => {
    const span = document.createElement('span');
    span.className = 'canon-figure-char';
    span.textContent = char;
    return span;
  }));
  if (before === undefined || before === text || !animated || still()) return;
  // up rolls new characters in from below
  const up = leadingNumber(text) >= leadingNumber(before) ? 1 : -1;
  const spans = [...element.children];
  for (const {
    index,
    old
  } of changedFromEnd(before, text)) {
    const span = spans[index];
    span.animate([{
      transform: `translateY(${up * 60}%)`,
      opacity: 0,
      filter: 'blur(2px)'
    }, {
      transform: 'none',
      opacity: 1,
      filter: 'none'
    }], {
      duration: rollMs,
      easing: 'cubic-bezier(0.2, 0.9, 0.3, 1)'
    });
    if (old === undefined) continue;
    const ghost = document.createElement('span');
    ghost.className = 'canon-figure-ghost';
    ghost.textContent = old;
    span.append(ghost);
    ghost.animate([{
      transform: 'none',
      opacity: 1,
      filter: 'none'
    }, {
      transform: `translateY(${-up * 60}%)`,
      opacity: 0,
      filter: 'blur(2px)'
    }], {
      duration: rollMs,
      easing: 'cubic-bezier(0.2, 0.9, 0.3, 1)',
      fill: 'forwards'
    }).finished.then(() => ghost.remove(), () => ghost.remove());
  }
});
function style(size = 40, colour, halo) {
  const parts = [`--canon-figure-size: ${size}px`];
  if (colour) parts.push(`--canon-figure-colour: ${colour}`);
  if (halo) {
    const edge = `0 0 1px ${halo}`;
    parts.push(`text-shadow: ${edge}, ${edge}, ${edge}, ${edge}, 0 3px 5px ${halo}`);
  }
  return htmlSafe(parts.join('; '));
}
/** A calculated figure whose changed characters roll. */
const CanonFigure = setComponentTemplate(precompileTemplate("<div class=\"canon-figure\" style={{style @size @colour @halo}} ...attributes>\n\t<span class=\"canon-figure-said\">{{@text}}{{@unit}}</span>\n\t<span class=\"canon-figure-text\" aria-hidden=\"true\" {{roll @text (if (eq @animated false) false true)}}></span>\n\t{{#if @unit}}\n\t\t<span class=\"canon-figure-unit\" aria-hidden=\"true\">{{@unit}}</span>\n\t{{/if}}\n</div>", {
  strictMode: true,
  scope: () => ({
    style,
    roll,
    eq
  })
}), templateOnly());
function eq(a, b) {
  return a === b;
}

export { CanonFigure as default };
//# sourceMappingURL=canon-figure.js.map
