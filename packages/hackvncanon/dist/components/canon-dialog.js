import "./canon-dialog.css"
import Component from '@glimmer/component';
import { guidFor } from '@ember/object/internals';
import { modifier } from 'ember-modifier';
import CanonGrid from './canon-grid.js';
import CanonHeading from './canon-heading.js';
import CanonRows from './canon-rows.js';
import { dialogMotion, reducedMotion } from '../lib/motion.js';
import '../tokens-a16WLreD.js';
import { precompileTemplate } from '@ember/template-compilation';
import { setComponentTemplate } from '@ember/component';

;

/**
 * A modal dialog: the platform's `<dialog>` with `showModal`, so the top
 * layer, the focus trap, Escape and `inert` on the page are the browser's.
 * Content renders while `open`; focus returns to the element that had it.
 */
class CanonDialog extends Component {
  titleId = `${guidFor(this)}-title`;
  messageId = `${guidFor(this)}-message`;
  element;
  #invoker;
  #closing = false;
  get classNames() {
    return this.args.alert ? 'canon-dialog canon-dialog--alert' : 'canon-dialog';
  }
  get dismissable() {
    return this.args.dismissable ?? true;
  }
  /** Keyframes of the motion in; played backwards on the way out. */
  keyframes() {
    return [{
      opacity: 0,
      transform: `scale(${dialogMotion.scale})`
    }, {
      opacity: 1,
      transform: 'none'
    }];
  }
  #animate(dialog, entering) {
    const options = entering ? {
      duration: dialogMotion.inMs,
      easing: dialogMotion.inEasing
    } : {
      duration: dialogMotion.outMs,
      easing: dialogMotion.outEasing,
      direction: 'reverse',
      fill: 'forwards'
    };
    return [dialog.animate(this.keyframes(), options), dialog.animate([{
      opacity: 0
    }, {
      opacity: 1
    }], {
      ...options,
      pseudoElement: '::backdrop'
    })];
  }
  close = (returnValue = '') => {
    const dialog = this.element;
    if (!dialog?.open || this.#closing) return;
    this.#closing = true;
    const animations = reducedMotion() ? [] : this.#animate(dialog, false);
    const done = () => {
      this.#closing = false;
      dialog.close(returnValue);
      // fill would hold next opening
      animations.forEach(animation => animation.cancel());
    };
    Promise.all(animations.map(animation => animation.finished)).then(done, done);
  };
  present = modifier((dialog, [open]) => {
    this.element = dialog;
    if (open && !dialog.open) {
      const active = document.activeElement;
      this.#invoker = active instanceof HTMLElement ? active : undefined;
      dialog.returnValue = '';
      dialog.showModal();
      if (!reducedMotion()) this.#animate(dialog, true);
    } else if (!open && dialog.open) {
      dialog.close();
    }
    const cancel = event => {
      event.preventDefault();
      if (this.dismissable) this.close();
    };
    // press must start outside
    let downOnBackdrop = false;
    const down = event => {
      downOnBackdrop = event.target === dialog;
    };
    const click = event => {
      if (!downOnBackdrop || event.target !== dialog) return;
      if (this.args.alert || !this.dismissable) return;
      const r = dialog.getBoundingClientRect();
      const inside = event.clientX >= r.left && event.clientX <= r.right && event.clientY >= r.top && event.clientY <= r.bottom;
      if (!inside) this.close();
    };
    const submit = event => {
      if (event.target.method !== 'dialog') return;
      event.preventDefault();
      const submitter = event.submitter;
      this.close(submitter?.value ?? '');
    };
    const closed = () => {
      const invoker = this.#invoker;
      this.#invoker = undefined;
      if (invoker?.isConnected) invoker.focus();
      this.args.onClose?.(dialog.returnValue);
    };
    dialog.addEventListener('cancel', cancel);
    dialog.addEventListener('pointerdown', down);
    dialog.addEventListener('click', click);
    dialog.addEventListener('submit', submit);
    dialog.addEventListener('close', closed);
    return () => {
      dialog.removeEventListener('cancel', cancel);
      dialog.removeEventListener('pointerdown', down);
      dialog.removeEventListener('click', click);
      dialog.removeEventListener('submit', submit);
      dialog.removeEventListener('close', closed);
    };
  });
  static {
    setComponentTemplate(precompileTemplate("<dialog class={{this.classNames}} role={{if @alert \"alertdialog\"}} aria-labelledby={{if @title this.titleId}} aria-describedby={{if @message this.messageId}} {{this.present @open}} ...attributes>\n\t{{#if @open}}\n\t\t<CanonRows @framed={{true}} class=\"canon-dialog-rows\">\n\t\t\t{{#if @title}}\n\t\t\t\t<CanonHeading @text={{@title}} id={{this.titleId}} class=\"canon-dialog-title\" />\n\t\t\t{{/if}}\n\t\t\t{{#if (has-block \"header\")}}\n\t\t\t\t<div class=\"canon-dialog-header\">{{yield this.close to=\"header\"}}</div>\n\t\t\t{{/if}}\n\t\t\t{{#if @message}}\n\t\t\t\t<p class=\"canon-dialog-message\" id={{this.messageId}}>{{@message}}</p>\n\t\t\t{{/if}}\n\t\t\t{{#if (has-block)}}\n\t\t\t\t<div class=\"canon-dialog-body\">{{yield this.close}}</div>\n\t\t\t{{/if}}\n\t\t\t{{#if (has-block \"footer\")}}\n\t\t\t\t<CanonGrid class=\"canon-dialog-footer\">{{yield this.close to=\"footer\"}}</CanonGrid>\n\t\t\t{{/if}}\n\t\t</CanonRows>\n\t{{/if}}\n</dialog>", {
      strictMode: true,
      scope: () => ({
        CanonRows,
        CanonHeading,
        CanonGrid
      })
    }), this);
  }
}

export { CanonDialog as default };
//# sourceMappingURL=canon-dialog.js.map
