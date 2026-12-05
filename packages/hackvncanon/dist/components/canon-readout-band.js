import "./canon-readout-band.css"
import Component from '@glimmer/component';
import CanonLamps, { transportLamps } from './canon-lamps.js';
import CanonTimecode from './canon-timecode.js';
import '../tokens-a16WLreD.js';
import { precompileTemplate } from '@ember/template-compilation';
import { setComponentTemplate } from '@ember/component';

;

/** Height of the row under the strip in `below`. */const readoutRow = 44;
/** The band's height for a strip of a given height, in `below`. */
function readoutBandHeight(strip) {
  return strip + readoutRow;
}
/** A strip of the whole file under a counter and transport lamps: the banner of a media tool. */
class CanonReadoutBand extends Component {
  get readout() {
    return this.args.readout ?? 'over';
  }
  get lit() {
    const {
      playing,
      paused,
      looping,
      recording
    } = this.args.transport;
    const lit = [];
    if (playing) lit.push('play');
    if (paused) lit.push('pause');
    if (looping) lit.push('loop');
    if (recording) lit.push('record');
    return lit;
  }
  get flashes() {
    return {
      loop: this.args.transport.loops ?? 0
    };
  }
  get seconds() {
    return this.args.transport.playhead ?? this.args.idle;
  }
  get label() {
    const {
      playhead
    } = this.args.transport;
    return playhead === undefined || playhead === null ? 'Length' : 'Position';
  }
  static {
    setComponentTemplate(precompileTemplate("<div class=\"canon-readout-band canon-readout-band--{{this.readout}}\" ...attributes>\n\t<div class=\"canon-readout-band-strip\">{{yield @transport.playhead}}</div>\n\t<div class=\"canon-readout-band-readout\">\n\t\t<CanonLamps @lamps={{if @lamps @lamps transportLamps}} @lit={{this.lit}} @flashes={{this.flashes}} />\n\t\t<CanonTimecode @seconds={{this.seconds}} @format={{@format}} @size={{if (isOver this.readout) 44 30}} @label={{this.label}} />\n\t</div>\n</div>", {
      strictMode: true,
      scope: () => ({
        CanonLamps,
        transportLamps,
        CanonTimecode,
        isOver
      })
    }), this);
  }
}
function isOver(readout) {
  return readout === 'over';
}

export { CanonReadoutBand as default, readoutBandHeight, readoutRow };
//# sourceMappingURL=canon-readout-band.js.map
