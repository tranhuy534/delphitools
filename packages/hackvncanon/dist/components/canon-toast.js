import "./canon-toast.css"
import Component from '@glimmer/component';
import { service } from '@ember/service';
import { modifier } from 'ember-modifier';
import { springEasing } from '../lib/motion.js';
import { placeToast } from '../lib/toast.js';
import '../tokens-a16WLreD.js';
import { Check } from 'lucide-static';
import CanonIcon from './canon-icon.js';
import { precompileTemplate } from '@ember/template-compilation';
import { setComponentTemplate } from '@ember/component';
import { g, i } from 'decorator-transforms/runtime-esm';

;

const bump = springEasing(0.6);
/** The column a pointer at `target` belongs to, with its bottom above a footer. */
function column(target) {
  const pad = 16;
  const split = target?.closest('.canon-split');
  if (!split) {
    return {
      left: 0,
      top: 0,
      right: window.innerWidth,
      bottom: window.innerHeight - pad
    };
  }
  const pane = target?.closest('.canon-split-pane')?.getBoundingClientRect();
  // one column: panes have no box of their own
  const box = pane && pane.width > 0 ? pane : split.getBoundingClientRect();
  let bottom = box.bottom - pad;
  const footer = split.querySelector('.canon-split-footer')?.getBoundingClientRect();
  if (footer && footer.left < box.right && footer.right > box.left) {
    bottom = footer.top - 10;
  }
  return {
    left: box.left,
    top: box.top,
    right: box.right,
    bottom
  };
}
/**
 * The toast outlet. Render it once, near the root of the app; the
 * canon-toast service shows it. It fades in, stays 1.4 s after the last show
 * and fades out; a show while visible bumps it.
 */
class CanonToast extends Component {
  static {
    g(this.prototype, "toast", [service('canon-toast')]);
  }
  #toast = (i(this, "toast"), void 0);
  /** Changes on every show, so a screen reader reads each one. */get announcement() {
    if (!this.toast.visible) return '';
    return this.toast.shown % 2 ? 'Copied' : 'Copied\u00a0';
  }
  present = modifier((element, [shown, visible]) => {
    const note = element.firstElementChild;
    if (shown === 0 || !note) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const showing = element.style.opacity === '1';
    if (!visible) {
      element.style.opacity = '0';
      element.animate([{
        opacity: 1,
        transform: 'none'
      }, {
        opacity: 0,
        transform: still ? 'none' : 'translateY(6px)'
      }], {
        duration: 300,
        easing: 'ease-in'
      });
      return;
    }
    const pointer = this.toast.lastPointer;
    const band = column(pointer?.target);
    note.style.maxWidth = `${Math.max(0, band.right - band.left - 32)}px`;
    const place = placeToast(band, note.offsetHeight, pointer);
    element.style.left = `${place.x}px`;
    element.style.top = `${place.bottom}px`;
    element.style.opacity = '1';
    if (!showing) {
      element.animate([{
        opacity: 0,
        transform: still ? 'none' : 'translateY(10px)'
      }, {
        opacity: 1,
        transform: 'none'
      }], {
        duration: 220,
        easing: 'ease-out'
      });
    } else if (!still) {
      element.animate([{
        transform: 'scale(1.06)'
      }, {
        transform: 'none'
      }], {
        duration: 350,
        easing: bump
      });
    }
  });
  static {
    setComponentTemplate(precompileTemplate("<div class=\"canon-toast-live\" role=\"status\">{{this.announcement}}</div>\n<div class=\"canon-toast\" aria-hidden=\"true\" {{this.present this.toast.shown this.toast.visible}} ...attributes>\n\t<div class=\"canon-toast-note\">\n\t\t<span class=\"canon-toast-check\"><CanonIcon @svg={{check}} /></span>\n\t\t<span class=\"canon-toast-title\">Copied</span>\n\t\t{{#if this.toast.detail}}\n\t\t\t<span class=\"canon-toast-detail\">{{this.toast.detail}}</span>\n\t\t{{/if}}\n\t</div>\n</div>", {
      strictMode: true,
      scope: () => ({
        CanonIcon,
        check: Check
      })
    }), this);
  }
}

export { CanonToast as default };
//# sourceMappingURL=canon-toast.js.map
