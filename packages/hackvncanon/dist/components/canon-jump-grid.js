import "./canon-jump-grid.css"
import Component from '@glimmer/component';
import { tracked } from '@glimmer/tracking';
import { fn } from '@ember/helper';
import { on } from '@ember/modifier';
import { modifier } from 'ember-modifier';
import CanonDialog from './canon-dialog.js';
import CanonGrid from './canon-grid.js';
import press from '../modifiers/canon-press.js';
import { appearDelay, jumpColumns } from '../lib/jump.js';
import { springEasing, reducedMotion } from '../lib/motion.js';
import '../tokens-a16WLreD.js';
import { precompileTemplate } from '@ember/template-compilation';
import { setComponentTemplate } from '@ember/component';
import { g, i } from 'decorator-transforms/runtime-esm';

;

// iOS crossDissolve: no scale
class FadingDialog extends CanonDialog {
  keyframes() {
    return [{
      opacity: 0
    }, {
      opacity: 1
    }];
  }
}
const tileSpring = springEasing(0.7);
const appear = modifier((tile, [index, count, current]) => {
  if (reducedMotion()) return;
  tile.animate([{
    opacity: 0,
    transform: 'scale(0.8) rotate(-0.05rad)'
  }, {
    opacity: 1,
    transform: 'none'
  }], {
    duration: 450,
    delay: appearDelay(index, count, current),
    easing: tileSpring,
    fill: 'backwards'
  });
});
/**
 * The Windows Phone jump list: every group of a long list as a tile over
 * the page, the group in view lit. A pick closes it and reports the group;
 * a click beside the tiles or Escape closes it.
 */
class CanonJumpGrid extends Component {
  static {
    g(this.prototype, "columns", [tracked], function () {
      return jumpColumns(window.innerWidth);
    });
  }
  #columns = (i(this, "columns"), void 0);
  get current() {
    return this.args.current ?? 0;
  }
  get tiles() {
    return this.args.sections.map((section, index) => ({
      ...section,
      index,
      value: String(index),
      lit: index === this.args.current
    }));
  }
  measure = modifier(holder => {
    const observer = new ResizeObserver(([entry]) => {
      const columns = jumpColumns(entry?.contentRect.width ?? 0);
      if (columns !== this.columns) this.columns = columns;
    });
    observer.observe(holder.closest('dialog') ?? holder);
    return () => observer.disconnect();
  });
  outside = (close, event) => {
    if (!event.target.closest('.canon-jump-grid-tile')) close();
  };
  closed = value => {
    this.args.onClose?.();
    if (value !== '') this.args.onPick?.(Number(value));
  };
  static {
    setComponentTemplate(precompileTemplate("<FadingDialog class=\"canon-jump-grid\" aria-label={{if @label @label \"Sections\"}} @open={{@open}} @onClose={{this.closed}} ...attributes>\n\t<:default as |close|>\n\t\t{{!-- template-lint-disable no-invalid-interactive --}}\n\t\t<div class=\"canon-jump-grid-holder\" {{this.measure}} {{on \"click\" (fn this.outside close)}}>\n\t\t\t<CanonGrid @columns={{this.columns}} @boxed={{true}}>\n\t\t\t\t{{#each this.tiles as |tile|}}\n\t\t\t\t\t{{!-- template-lint-disable no-autofocus-attribute --}}\n\t\t\t\t\t<button type=\"button\" class=\"canon-jump-grid-tile\n\t\t\t\t\t\t\t{{if tile.lit \"canon-jump-grid-tile--lit\"}}\" aria-current={{if tile.lit \"true\"}} autofocus={{tile.lit}} {{press}} {{appear tile.index this.tiles.length this.current}} {{on \"click\" (fn close tile.value)}}>\n\t\t\t\t\t\t<span class=\"canon-jump-grid-title\">{{tile.title}}</span>\n\t\t\t\t\t\t{{#if tile.detail}}\n\t\t\t\t\t\t\t<span class=\"canon-jump-grid-detail\">{{tile.detail}}</span>\n\t\t\t\t\t\t{{/if}}\n\t\t\t\t\t</button>\n\t\t\t\t{{/each}}\n\t\t\t</CanonGrid>\n\t\t</div>\n\t</:default>\n</FadingDialog>", {
      strictMode: true,
      scope: () => ({
        FadingDialog,
        on,
        fn,
        CanonGrid,
        press,
        appear
      })
    }), this);
  }
}

export { CanonJumpGrid as default };
//# sourceMappingURL=canon-jump-grid.js.map
