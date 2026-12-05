import Component from '@glimmer/component';
import { modifier } from 'ember-modifier';
import { htmlSafe } from '@ember/template';
import { drawBox, MathMorph } from '../lib/math/draw.js';
import { canvasMetrics } from '../lib/math/measure.js';
import { keyed } from '../lib/math/morph.js';
import { parse, present, N } from '../lib/math/node.js';
import { Typesetter } from '../lib/math/typeset.js';
import '../tokens-a16WLreD.js';
import '../canon-math-view-GQTChV6i.js';
import { precompileTemplate } from '@ember/template-compilation';
import { setComponentTemplate } from '@ember/component';

const morphs = new WeakMap();
const draw = modifier((svg, [box]) => {
  drawBox(svg, box);
});
/**
 * Typeset atoms drawn at their own size, scaled down to fit a narrower
 * frame and centred (CanonMathView). With `morphs`, a change animates
 * through CanonMathMorph.
 */
class CanonMathView extends Component {
  get box() {
    if (this.args.box) return this.args.box;
    const setter = new Typesetter(canvasMetrics, this.args.size ?? 22, this.args.ink ?? 'result');
    const text = this.args.text ?? '';
    const node = parse(text);
    return setter.layout(node ? this.args.presents ? present(node) : node : N.word(text));
  }
  get label() {
    return this.args.label ?? this.args.text;
  }
  get morphStyle() {
    return htmlSafe(`min-block-size: ${Math.ceil(this.box.height)}px`);
  }
  morph = modifier((group, [box]) => {
    const host = group.closest('.canon-math-view');
    const morph = morphs.get(group) ?? new MathMorph(group);
    morphs.set(group, morph);
    const place = animated => {
      const scale = Math.min(1, host.clientWidth / Math.max(box.width, 1), host.clientHeight / Math.max(box.height, 1));
      const left = (host.clientWidth - box.width * scale) / 2;
      const top = (host.clientHeight - box.height * scale) / 2 + box.ascent * scale;
      morph.show(keyed(box.atoms, 'view', atom => ({
        atom: {
          ...atom,
          weight: atom.weight * scale
        },
        frame: {
          x: left + atom.frame.x * scale,
          y: top + atom.frame.y * scale,
          width: atom.frame.width * scale,
          height: atom.frame.height * scale
        },
        alpha: 1
      })), animated);
    };
    const drawn = group.childElementCount > 0;
    place(drawn);
    let width = host.clientWidth;
    const resize = new ResizeObserver(() => {
      if (host.clientWidth === width) return;
      width = host.clientWidth;
      place(false);
    });
    resize.observe(host);
    return () => resize.disconnect();
  });
  static {
    setComponentTemplate(precompileTemplate("{{#if @morphs}}\n\t<div class=\"canon-math-view canon-math-view--morph\n\t\t\t{{if @faint \"canon-math-view--faint\"}}\n\t\t\t{{if @mono \"canon-math-view--mono\"}}\" style={{this.morphStyle}} ...attributes>\n\t\t<svg role=\"img\" aria-label={{this.label}}><g {{this.morph this.box}}></g></svg>\n\t</div>\n{{else}}\n\t<svg class=\"canon-math-view\n\t\t\t{{if @faint \"canon-math-view--faint\"}}\n\t\t\t{{if @mono \"canon-math-view--mono\"}}\" role=\"img\" aria-label={{this.label}} {{draw this.box}} ...attributes></svg>\n{{/if}}", {
      strictMode: true,
      scope: () => ({
        draw
      })
    }), this);
  }
}

export { CanonMathView as default };
//# sourceMappingURL=canon-math-view.js.map
