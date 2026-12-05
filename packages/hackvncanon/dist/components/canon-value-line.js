import "./canon-value-line.css"
import Component from '@glimmer/component';
import { service } from '@ember/service';
import { on } from '@ember/modifier';
import { htmlSafe } from '@ember/template';
import { modifier } from 'ember-modifier';
import press from '../modifiers/canon-press.js';
import '../tokens-a16WLreD.js';
import { Copy } from 'lucide-static';
import CanonIcon from './canon-icon.js';
import { precompileTemplate } from '@ember/template-compilation';
import { setComponentTemplate } from '@ember/component';
import templateOnly from '@ember/component/template-only';
import { g, i } from 'decorator-transforms/runtime-esm';

;

const CopyGlyph = setComponentTemplate(precompileTemplate("<CanonIcon @svg={{copy}} />", {
  strictMode: true,
  scope: () => ({
    CanonIcon,
    copy: Copy
  })
}), templateOnly());
const dash = '—';
const shownBefore = new WeakMap();
/** The old value stays for the delay, then crossfades to the new one. */
const fade = modifier((element, [text, delay]) => {
  const before = shownBefore.get(element);
  shownBefore.set(element, text);
  if (delay === undefined || before === undefined || before === text) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const ghost = document.createElement('span');
  ghost.className = 'canon-value-line-value canon-value-line-ghost';
  ghost.textContent = before;
  ghost.setAttribute('aria-hidden', 'true');
  Object.assign(ghost.style, {
    insetInlineStart: `${element.offsetLeft}px`,
    insetBlockStart: `${element.offsetTop}px`,
    inlineSize: `${element.offsetWidth}px`
  });
  element.after(ghost);
  const duration = parseFloat(getComputedStyle(element).getPropertyValue('--canon-value-line-fade')) || 250;
  const timing = {
    duration,
    delay: delay * 1000
  };
  element.animate({
    opacity: [0, 1]
  }, {
    ...timing,
    fill: 'backwards'
  });
  ghost.animate({
    opacity: [1, 0]
  }, {
    ...timing,
    fill: 'forwards'
  }).finished.catch(() => undefined).finally(() => ghost.remove());
});
/** A name and a value in a flush cell; a tap copies the value and confirms with the toast. */
class CanonValueLine extends Component {
  static {
    g(this.prototype, "toast", [service('canon-toast')]);
  }
  #toast = (i(this, "toast"), void 0);
  get layout() {
    return this.args.layout ?? 'beside';
  }
  get shown() {
    return this.args.value ?? dash;
  }
  get disabled() {
    return this.args.disabled || this.args.value == null;
  }
  get characters() {
    const {
      tint
    } = this.args;
    return tint ? [...this.shown].map(character => ({
      character,
      style: htmlSafe(`color: ${tint(character)}`)
    })) : undefined;
  }
  get ariaLabel() {
    return this.layout === 'numbered' ? this.shown : `${this.args.label} ${this.shown}`;
  }
  get style() {
    return htmlSafe(`--canon-value-line-label: ${this.args.labelWidth ?? 48}px`);
  }
  copy = () => void this.toast.copy(this.shown);
  static {
    setComponentTemplate(precompileTemplate("<button type=\"button\" class=\"canon-value-line canon-value-line--{{this.layout}}\n\t\t{{if @wraps \"canon-value-line--wraps\"}}\n\t\t{{if @lit \"canon-value-line--lit\"}}\" style={{this.style}} aria-label={{this.ariaLabel}} aria-current={{if @lit \"true\"}} disabled={{this.disabled}} {{press}} {{on \"click\" this.copy}} ...attributes>\n\t<span class=\"canon-value-line-label\">{{@label}}</span>\n\t<span class=\"canon-value-line-value\" {{fade this.shown @fadeDelay}}>{{#if this.characters}}{{#each this.characters as |c|}}<span style={{c.style}}>{{c.character}}</span>{{/each}}{{else}}{{this.shown}}{{/if}}</span>\n\t<span class=\"canon-value-line-glyph\" aria-hidden=\"true\"><CopyGlyph /></span>\n</button>", {
      strictMode: true,
      scope: () => ({
        press,
        on,
        fade,
        CopyGlyph
      })
    }), this);
  }
}

export { CanonValueLine as default };
//# sourceMappingURL=canon-value-line.js.map
