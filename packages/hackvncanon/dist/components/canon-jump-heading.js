import "./canon-jump-heading.css"
import Component from '@glimmer/component';
import { tracked } from '@glimmer/tracking';
import { on } from '@ember/modifier';
import CanonJumpGrid from './canon-jump-grid.js';
import press from '../modifiers/canon-press.js';
import { litIndex } from '../lib/jump.js';
import { reducedMotion } from '../lib/motion.js';
import '../tokens-a16WLreD.js';
import './canon-heading.js';
import { precompileTemplate } from '@ember/template-compilation';
import { setComponentTemplate } from '@ember/component';
import { g, i } from 'decorator-transforms/runtime-esm';

;

function scroller(element) {
  for (let at = element.parentElement; at; at = at.parentElement) {
    const style = getComputedStyle(at);
    // a display: contents pane has no box of its own
    if (style.display !== 'contents' && /auto|scroll/.test(style.overflowY)) return at;
  }
  return document.documentElement;
}
/**
 * A CanonHeading with a chevron that opens a CanonJumpGrid of every jump
 * heading in the same scrolling box, lit at the group in view; a pick
 * scrolls that heading to the top and focuses it.
 */
class CanonJumpHeading extends Component {
  static {
    g(this.prototype, "sections", [tracked]);
  }
  #sections = (i(this, "sections"), void 0);
  static {
    g(this.prototype, "current", [tracked], function () {
      return 0;
    });
  }
  #current = (i(this, "current"), void 0);
  headings = [];
  show = event => {
    const heading = event.currentTarget.closest('.canon-jump-heading');
    const box = scroller(heading);
    const top = box === document.documentElement ? 0 : box.getBoundingClientRect().top;
    this.headings = [...box.querySelectorAll('.canon-jump-heading')];
    this.current = litIndex(this.headings.map(h => h.getBoundingClientRect().top), top);
    this.sections = this.headings.map(h => ({
      title: h.dataset['canonJumpTitle'] ?? '',
      detail: h.dataset['canonJumpDetail']
    }));
  };
  closed = () => {
    this.sections = undefined;
  };
  pick = index => {
    const target = this.headings[index];
    if (!target?.isConnected) return;
    target.scrollIntoView({
      block: 'start',
      behavior: reducedMotion() ? 'instant' : 'smooth'
    });
    target.querySelector('button')?.focus({
      preventScroll: true
    });
  };
  static {
    setComponentTemplate(precompileTemplate("<h3 class=\"canon-heading canon-jump-heading\" data-canon-jump-title={{@text}} data-canon-jump-detail={{@detail}} ...attributes>\n\t<button type=\"button\" class=\"canon-jump-heading-button\" aria-haspopup=\"dialog\" aria-expanded={{if this.sections \"true\" \"false\"}} {{press}} {{on \"click\" this.show}}>{{@text}}<span class=\"canon-jump-heading-chevron\" aria-hidden=\"true\">\u203A</span></button>\n</h3>\n{{#if this.sections}}\n\t<CanonJumpGrid @open={{true}} @sections={{this.sections}} @current={{this.current}} @onPick={{this.pick}} @onClose={{this.closed}} />\n{{/if}}", {
      strictMode: true,
      scope: () => ({
        press,
        on,
        CanonJumpGrid
      })
    }), this);
  }
}

export { CanonJumpHeading as default };
//# sourceMappingURL=canon-jump-heading.js.map
