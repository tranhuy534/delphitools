import "./canon-loupe.css"
import Component from '@glimmer/component';
import { htmlSafe } from '@ember/template';
import { modifier } from 'ember-modifier';
import { hex, takesBlackInk } from '../lib/colour.js';
import '../tokens-a16WLreD.js';
import { precompileTemplate } from '@ember/template-compilation';
import { setComponentTemplate } from '@ember/component';

;

/** 31 px across when no pixels are given, as on iOS. */const defaultCount = 31;
/**
 * The pixels around a sample point, magnified without smoothing, framed in
 * the sampled colour. Place it with `frame` from `lib/loupe.ts`; it takes
 * no pointer input.
 */
class CanonLoupe extends Component {
  get count() {
    return this.args.pixels?.width || defaultCount;
  }
  get style() {
    const colour = hex(this.args.colour);
    const ink = takesBlackInk(this.args.colour) ? 'var(--canon-loupe-ink-dark)' : 'var(--canon-loupe-ink-light)';
    return htmlSafe(`--canon-loupe-colour: ${colour}; --canon-loupe-ink: ${ink}; --canon-loupe-count: ${this.count}`);
  }
  draw = modifier((canvas, [pixels]) => {
    const context = canvas.getContext('2d');
    if (!context) return;
    if (!pixels) {
      context.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }
    canvas.width = pixels.width;
    canvas.height = pixels.height;
    if (pixels instanceof ImageData) context.putImageData(pixels, 0, 0);else context.drawImage(pixels, 0, 0);
  });
  static {
    setComponentTemplate(precompileTemplate("<div class=\"canon-loupe\" style={{this.style}} aria-hidden=\"true\" ...attributes>\n\t<canvas class=\"canon-loupe-pixels\" {{this.draw @pixels}}></canvas>\n\t<div class=\"canon-loupe-centre\"></div>\n</div>", {
      strictMode: true
    }), this);
  }
}

export { CanonLoupe as default };
//# sourceMappingURL=canon-loupe.js.map
