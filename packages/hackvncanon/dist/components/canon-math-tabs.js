import "./canon-math-tabs.css"
import Component from '@glimmer/component';
import { fn } from '@ember/helper';
import { on } from '@ember/modifier';
import { htmlSafe } from '@ember/template';
import press from '../modifiers/canon-press.js';
import CanonMathView from './canon-math-view.js';
import { canvasMetrics } from '../lib/math/measure.js';
import { Typesetter } from '../lib/math/typeset.js';
import '../tokens-a16WLreD.js';
import { precompileTemplate } from '@ember/template-compilation';
import { setComponentTemplate } from '@ember/component';

;

const accents = ['var(--canon-foreground)', 'var(--canon-math-green)', 'var(--canon-math-blue)', 'var(--canon-math-clay)'];
const names = ['Numbers', 'Functions', 'Calculus', 'Letters'];
const lampHeight = 3;
function faces() {
  const setter = new Typesetter(canvasMetrics, 18);
  const functions = setter.text('f', {
    italic: true
  }).append(setter.parens(setter.text('x', {
    italic: true
  }), 0), 1);
  const calculus = setter.text('∫').append(setter.text('Σ'), 3);
  return [setter.text('123'), functions, calculus, setter.text('xyz', {
    italic: true
  })];
}
/**
 * The pages' names as maths, each lit in its page's colour as the page comes
 * into view, over a lamp that slides and changes colour with the swipe.
 */
class CanonMathTabs extends Component {
  faces = faces();
  get progress() {
    return Math.min(Math.max(this.args.progress, 0), names.length - 1);
  }
  get tabs() {
    return this.faces.map((face, index) => {
      const near = Math.max(0, 1 - Math.abs(this.progress - index));
      return {
        face,
        index,
        name: names[index],
        selected: near > 0.5,
        style: htmlSafe(`color: color-mix(in srgb, var(--canon-muted-foreground), ${accents[index]} ${Math.round(near * 100)}%)`)
      };
    });
  }
  get lampStyle() {
    const low = Math.floor(this.progress);
    const high = Math.min(low + 1, names.length - 1);
    const share = this.progress - low;
    // lamp narrows mid-swipe
    const width = 0.62 * (1 - 0.35 * Math.sin(Math.PI * share));
    return htmlSafe(`--canon-math-progress: ${this.progress}; --canon-math-lamp: ${width}; background: color-mix(in srgb, ${accents[low]}, ${accents[high]} ${Math.round(share * 100)}%)`);
  }
  select = index => this.args.onSelect?.(index);
  static {
    setComponentTemplate(precompileTemplate("<div class=\"canon-math-tabs\" ...attributes>\n\t{{#each this.tabs as |tab|}}\n\t\t<button type=\"button\" class=\"canon-math-tab\" aria-label={{tab.name}} aria-current={{if tab.selected \"true\"}} style={{tab.style}} {{press}} {{on \"click\" (fn this.select tab.index)}}><CanonMathView @box={{tab.face}} @mono={{true}} aria-hidden=\"true\" /></button>\n\t{{/each}}\n\t<span class=\"canon-math-tabs-lamp\" style={{this.lampStyle}}></span>\n</div>", {
      strictMode: true,
      scope: () => ({
        press,
        on,
        fn,
        CanonMathView
      })
    }), this);
  }
}

export { CanonMathTabs as default, lampHeight };
//# sourceMappingURL=canon-math-tabs.js.map
