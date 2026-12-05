import "./canon-tooltip.css"
import Component from '@glimmer/component';
import { guidFor } from '@ember/object/internals';
import { hash } from '@ember/helper';
import { modifier } from 'ember-modifier';
import { panelFor, attach, isOpen, hide } from '../lib/popover.js';
import '../tokens-a16WLreD.js';
import '../canon-popover-BYu6iRhy.js';
import { precompileTemplate } from '@ember/template-compilation';
import { setComponentTemplate } from '@ember/component';

;

/** The pointer may cross the gap onto the hint in this many ms before it hides. */const tooltipGraceMs = 100;
function describe(element, id, on) {
  const ids = (element.getAttribute('aria-describedby') ?? '').split(/\s+/).filter(other => other && other !== id);
  if (on) ids.push(id);
  if (ids.length) element.setAttribute('aria-describedby', ids.join(' '));else element.removeAttribute('aria-describedby');
}
/**
 * A hint shown while the pointer is over the trigger or keyboard focus is
 * on it. Escape and a press hide it.
 */
class CanonTooltip extends Component {
  id = `${guidFor(this)}-tooltip`;
  trigger = modifier(element => {
    const tip = panelFor(element, this.id);
    const detach = attach(tip, element, {
      placement: this.args.placement ?? 'top'
    });
    describe(element, this.id, true);
    let leaving;
    const show = () => {
      window.clearTimeout(leaving);
      if (!isOpen(tip)) tip.showPopover();
    };
    const hideNow = () => {
      window.clearTimeout(leaving);
      hide(tip);
    };
    const hideSoon = () => {
      window.clearTimeout(leaving);
      leaving = window.setTimeout(() => hide(tip), tooltipGraceMs);
    };
    const enter = event => {
      if (event.pointerType !== 'touch') show();
    };
    // a click focuses the trigger without :focus-visible, and should not bring the hint back
    const focus = () => {
      if (element.matches(':focus-visible')) show();
    };
    const escape = event => {
      if (event.key === 'Escape' && isOpen(tip)) hideNow();
    };
    const listeners = [[element, 'pointerenter', enter], [element, 'pointerleave', hideSoon], [element, 'pointerdown', hideNow], [element, 'focusin', focus], [element, 'focusout', hideNow], [tip, 'pointerenter', show], [tip, 'pointerleave', hideSoon], [document, 'keydown', escape]];
    for (const [target, type, listener] of listeners) target.addEventListener(type, listener);
    return () => {
      window.clearTimeout(leaving);
      for (const [target, type, listener] of listeners) target.removeEventListener(type, listener);
      describe(element, this.id, false);
      detach();
    };
  });
  static {
    setComponentTemplate(precompileTemplate("{{yield (hash trigger=this.trigger)}}\n<div id={{this.id}} class=\"canon-popover canon-tooltip\" popover=\"manual\" role=\"tooltip\" ...attributes>{{@text}}</div>", {
      strictMode: true,
      scope: () => ({
        hash
      })
    }), this);
  }
}

export { CanonTooltip as default, tooltipGraceMs };
//# sourceMappingURL=canon-tooltip.js.map
