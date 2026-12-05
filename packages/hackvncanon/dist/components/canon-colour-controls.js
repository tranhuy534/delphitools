import "./canon-colour-controls.css"
import Component from '@glimmer/component';
import { tracked } from '@glimmer/tracking';
import { fn } from '@ember/helper';
import { modifier } from 'ember-modifier';
import { pointFor, colourAt, channels, solidSpaces, spaceNames } from '../lib/colour-space.js';
import CanonColourNotationInput from './canon-colour-notation-input.js';
import CanonRow from './canon-row.js';
import CanonSegmented from './canon-segmented.js';
import CanonSlider from './canon-slider.js';
import CanonSwitch from './canon-switch.js';
import '../tokens-a16WLreD.js';
import { precompileTemplate } from '@ember/template-compilation';
import { setComponentTemplate } from '@ember/component';
import { g, i } from 'decorator-transforms/runtime-esm';

;

class CanonColourSolidState {
  static {
    g(this.prototype, "space", [tracked]);
  }
  #space = (i(this, "space"), void 0);
  static {
    g(this.prototype, "point", [tracked]);
  }
  #point = (i(this, "point"), void 0);
  static {
    g(this.prototype, "animated", [tracked], function () {
      return false;
    });
  }
  #animated = (i(this, "animated"), void 0);
  /** The last change of `point` eases, as after a tap on a slider track; drags and picks follow at once. */
  static {
    g(this.prototype, "activeRow", [tracked]);
  }
  #activeRow = (i(this, "activeRow"), void 0);
  /** The slider row that is the solid's slice; row 3, CMYK's black, never slices. */
  static {
    g(this.prototype, "slices", [tracked], function () {
      return true;
    });
  }
  #slices = (i(this, "slices"), void 0);
  /** Slices along the active row's channel; false cuts the solid away instead. */
  static {
    g(this.prototype, "viewPlane", [tracked], function () {
      return false;
    });
  }
  #viewPlane = (i(this, "viewPlane"), void 0);
  /** The View plane switch. */
  static {
    g(this.prototype, "showsWhole", [tracked], function () {
      return false;
    });
  }
  #showsWhole = (i(this, "showsWhole"), void 0);
  /** True while CMYK's black changes. */
  constructor({
    space = 'hsl',
    colour = [0.12, 0.4, 0.15],
    activeRow = 0
  } = {}) {
    this.space = space;
    this.point = pointFor(space, colour);
    this.activeRow = activeRow;
  }
  get colour() {
    return colourAt(this.space, this.point);
  }
  get isOrtho() {
    return this.slices && this.viewPlane;
  }
  get sliceAxis() {
    if (!this.slices) return undefined;
    return channels(this.space)[Math.min(this.activeRow, 2)]?.axis;
  }
  setPoint(point, animated) {
    this.animated = animated;
    this.point = point;
  }
  /** Eases to `colour`. */
  use = colour => {
    this.setPoint(pointFor(this.space, colour), true);
  };
  selectSpace(space) {
    this.space = space;
  }
  /** The solid's change callback. */
  pick = point => this.setPoint(point, false);
}
const spaceTitles = solidSpaces.map(space => spaceNames[space]);
const fixed = decimals => value => value.toFixed(decimals);
/**
 * Rows that drive a CanonColourSolid: any notation beside an eyedropper,
 * the space, one slider per channel and the View plane switch. The active
 * slider row is the solid's slice. Place it inside a CanonRows.
 */
class CanonColourControls extends Component {
  get state() {
    return this.args.state;
  }
  get spaceIndex() {
    return solidSpaces.indexOf(this.state.space);
  }
  get rows() {
    const {
      state
    } = this;
    const list = channels(state.space);
    const lit = state.slices ? Math.min(state.activeRow, 2) : -1;
    const longest = list.reduce((a, c) => c.name.length > a.length ? c.name : a, '');
    return list.map((channel, index) => ({
      index,
      channel,
      value: state.point[channel.axis] * channel.scale + channel.offset,
      lit: index === lit,
      longest
    }));
  }
  selectSpace = index => {
    this.state.selectSpace(solidSpaces[index]);
  };
  slide = (index, value, dragging) => {
    const channel = channels(this.state.space)[index];
    if (!channel) return;
    if (index < 3) this.state.activeRow = index;
    const next = [...this.state.point];
    next[channel.axis] = (value - channel.offset) / channel.scale;
    // taps ease, drags follow
    this.state.setPoint(next, !dragging);
  };
  // CanonSlider has no touch-down callback: a touch picks the row, black shows the whole solid
  touch = modifier((slider, [index]) => {
    const down = () => {
      if (index === 3) this.state.showsWhole = true;else this.state.activeRow = index;
      window.addEventListener('pointerup', up);
      window.addEventListener('pointercancel', up);
    };
    const up = () => {
      this.state.showsWhole = false;
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
    };
    slider.addEventListener('pointerdown', down);
    return () => {
      slider.removeEventListener('pointerdown', down);
      up();
    };
  });
  toggleViewPlane = on => {
    this.state.viewPlane = on;
  };
  static {
    setComponentTemplate(precompileTemplate("<div class=\"canon-colour-controls\" ...attributes>\n\t{{#unless @hidesNotation}}\n\t\t<CanonRow @title={{if @notationTitle @notationTitle \"Any notation\"}} @form=\"stacked\" as |titleId|>\n\t\t\t<CanonColourNotationInput @colour={{this.state.colour}} @onColour={{this.state.use}} @labelledBy={{titleId}} />\n\t\t</CanonRow>\n\t{{/unless}}\n\t<CanonRow @title=\"Space\" @form=\"stacked\">\n\t\t<CanonSegmented @items={{spaceTitles}} @selected={{this.spaceIndex}} @columns={{4}} @onChange={{this.selectSpace}} />\n\t</CanonRow>\n\t{{#each this.rows key=\"index\" as |row|}}\n\t\t<CanonRow class=\"canon-colour-controls-channel\n\t\t\t\t{{if row.lit \"canon-colour-controls-lit\"}}\" @title={{row.channel.name}} @detail={{row.channel.detail}} @form=\"flush\" @sizingTitle={{row.longest}} as |titleId|>\n\t\t\t<CanonSlider @value={{row.value}} @min={{row.channel.min}} @max={{row.channel.max}} @readout={{fixed row.channel.decimals}} @labelledBy={{titleId}} @onChange={{fn this.slide row.index}} {{this.touch row.index}} />\n\t\t</CanonRow>\n\t{{/each}}\n\t{{yield}}\n\t<CanonRow @title=\"View plane\" as |titleId|>\n\t\t<CanonSwitch @on={{this.state.viewPlane}} @onChange={{this.toggleViewPlane}} aria-labelledby={{titleId}} />\n\t</CanonRow>\n</div>", {
      strictMode: true,
      scope: () => ({
        CanonRow,
        CanonColourNotationInput,
        CanonSegmented,
        spaceTitles,
        CanonSlider,
        fixed,
        fn,
        CanonSwitch
      })
    }), this);
  }
}

export { CanonColourSolidState, CanonColourControls as default };
//# sourceMappingURL=canon-colour-controls.js.map
