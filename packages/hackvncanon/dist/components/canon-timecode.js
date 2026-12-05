import "./canon-timecode.css"
import Component from '@glimmer/component';
import { htmlSafe } from '@ember/template';
import { hundredths, hasDigits, timecodeRuns } from '../lib/timecode.js';
import '../tokens-a16WLreD.js';
import { precompileTemplate } from '@ember/template-compilation';
import { setComponentTemplate } from '@ember/component';

;

/**
 * FluoWrite's full stop is 8.2 units wide against the colon's 21.8, and the
 * digits have no side bearing; padding either side seats it in a slot a
 * little wider than a colon's.
 */
const stopPadding = ((21.8 - 8.2) / 2 + 4) / 100;
/**
 * Counter in the segment font, for the corner of a waveform band. Leading
 * zeros that carry no value are dimmed.
 */
class CanonTimecode extends Component {
  #shape = hundredths(0);
  get display() {
    const {
      text,
      seconds,
      format
    } = this.args;
    const shape = text === undefined ? (format ?? hundredths)(seconds ?? 0) : text;
    const blank = text === undefined ? seconds === undefined || seconds === null : !hasDigits(text);
    // a null text keeps the last shape, as hyphens
    // eslint-disable-next-line ember/no-side-effects
    if (shape) this.#shape = shape;
    return {
      shape: this.#shape,
      blank
    };
  }
  get runs() {
    const {
      shape,
      blank
    } = this.display;
    return timecodeRuns(shape, blank);
  }
  get spoken() {
    const {
      blank
    } = this.display;
    return blank ? undefined : this.runs.map(run => run.text).join('');
  }
  get style() {
    const size = this.args.size ?? 44;
    const parts = [`--canon-timecode-size: ${size}px`, `--canon-timecode-stop: ${stopPadding * size}px`];
    if (this.args.halo) parts.push(`--canon-timecode-halo: ${this.args.halo}`);
    return htmlSafe(parts.join('; '));
  }
  static {
    setComponentTemplate(precompileTemplate("<span class=\"canon-timecode\" style={{this.style}} role=\"timer\" aria-label={{@label}} ...attributes>\n\t<span class=\"canon-timecode-halo\" aria-hidden=\"true\">{{#each this.runs as |run|}}<span class={{if run.stop \"canon-timecode-stop\"}}>{{run.text}}</span>{{/each}}</span>\n\t<span class=\"canon-timecode-digits\" aria-hidden=\"true\">{{#each this.runs as |run|}}<span class=\"{{if run.stop \"canon-timecode-stop\"}}\n\t\t\t\t\t{{if run.dim \"canon-timecode-dim\"}}\">{{run.text}}</span>{{/each}}</span>\n\t{{#if this.spoken}}\n\t\t<span class=\"canon-timecode-spoken\">{{this.spoken}}</span>\n\t{{/if}}\n</span>", {
      strictMode: true
    }), this);
  }
}

export { CanonTimecode as default, stopPadding };
//# sourceMappingURL=canon-timecode.js.map
