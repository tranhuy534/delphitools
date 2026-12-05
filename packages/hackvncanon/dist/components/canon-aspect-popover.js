import "./canon-aspect-popover.css"
import Component from '@glimmer/component';
import { guidFor } from '@ember/object/internals';
import { htmlSafe } from '@ember/template';
import { modifier } from 'ember-modifier';
import { ArrowLeftRight } from 'lucide-static';
import CanonButton from './canon-button.js';
import CanonGrid from './canon-grid.js';
import CanonIcon from './canon-icon.js';
import CanonNumberField from './canon-number-field.js';
import CanonRow from './canon-row.js';
import CanonRows from './canon-rows.js';
import CanonSegmented from './canon-segmented.js';
import { ChevronsUpDown } from '../lib/control-icons.js';
import { Hold } from '../lib/hold.js';
import { panelFor, attach, isOpen } from '../lib/popover.js';
import '../tokens-a16WLreD.js';
import '../canon-popover-BYu6iRhy.js';
import '../canon-menu-cell-DM1fDCgS.js';
import { precompileTemplate } from '@ember/template-compilation';
import { setComponentTemplate } from '@ember/component';
import templateOnly from '@ember/component/template-only';

;

const gcd = (a, b) => b ? gcd(b, a % b) : a;
/** `16:9` for 1920 by 1080; sides that are not whole numbers stay as given. */
function ratioText(width, height) {
  const whole = Number.isInteger(width) && Number.isInteger(height);
  const d = whole && width > 0 && height > 0 ? gcd(width, height) : 1;
  return `${width / d}:${height / d}`;
}
function sameRatio(a, b) {
  return a.width * b.height === a.height * b.width;
}
/** The largest `width` by `height` rectangle inside a `box` px square. */
function fitRatio(width, height, box) {
  const w = Math.max(width, 1);
  const h = Math.max(height, 1);
  const scale = box / Math.max(w, h);
  return {
    width: w * scale,
    height: h * scale
  };
}
function shapeOf(width, height) {
  if (width === height) return 'Square';
  return width > height ? 'Landscape' : 'Portrait';
}
const previewBox = 96;
const Swap = setComponentTemplate(precompileTemplate("<CanonIcon @svg={{arrowLeftRight}} />", {
  strictMode: true,
  scope: () => ({
    CanonIcon,
    arrowLeftRight: ArrowLeftRight
  })
}), templateOnly());
/**
 * A menu-cell trigger showing a width by height ratio, which opens a panel
 * to type both sides, swap them or take a preset, over a preview of the
 * shape. Escape or a click outside closes it; focus goes back to the cell.
 */
class CanonAspectPopover extends Component {
  id = `${guidFor(this)}-aspect`;
  valueId = `${guidFor(this)}-aspect-value`;
  hold = new Hold();
  get pair() {
    return this.hold.read(this.args.width, this.args.height) ?? [this.args.width, this.args.height];
  }
  get width() {
    return this.pair[0];
  }
  get height() {
    return this.pair[1];
  }
  get max() {
    return this.args.max ?? 9999;
  }
  get text() {
    return ratioText(this.width, this.height);
  }
  get shape() {
    return shapeOf(this.width, this.height);
  }
  get square() {
    return this.width === this.height;
  }
  get labelledBy() {
    return this.args.labelledBy ? `${this.args.labelledBy} ${this.valueId}` : undefined;
  }
  get previewStyle() {
    const {
      width,
      height
    } = fitRatio(this.width, this.height, previewBox);
    return htmlSafe(`inline-size: ${width.toFixed(1)}px; block-size: ${height.toFixed(1)}px`);
  }
  get presetTitles() {
    return (this.args.presets ?? []).map(p => p.label ?? `${p.width}:${p.height}`);
  }
  get presetIndex() {
    const at = (this.args.presets ?? []).findIndex(p => sameRatio(p, {
      width: this.width,
      height: this.height
    }));
    return at < 0 ? null : at;
  }
  change(width, height) {
    if (width === this.width && height === this.height) return;
    this.hold.set([width, height]);
    this.args.onChange?.(width, height);
  }
  setWidth = width => this.change(width, this.height);
  setHeight = height => this.change(this.width, height);
  swap = () => this.change(this.height, this.width);
  pickPreset = index => {
    const preset = this.args.presets?.[index];
    if (preset) this.change(preset.width, preset.height);
  };
  trigger = modifier(button => {
    const panel = panelFor(button, this.id);
    const detach = attach(panel, button, {
      placement: this.args.placement ?? 'bottom-end',
      invokes: true,
      haspopup: 'dialog'
    });
    const opened = () => {
      if (!isOpen(panel)) return;
      const field = panel.querySelector('input');
      field?.focus({
        preventScroll: true
      });
      field?.select();
    };
    panel.addEventListener('toggle', opened);
    return () => {
      panel.removeEventListener('toggle', opened);
      detach();
    };
  });
  static {
    setComponentTemplate(precompileTemplate("<button type=\"button\" class=\"canon-menu-cell canon-aspect-popover-trigger\n\t\t{{if @disabled \"canon-menu-cell--disabled\"}}\" aria-labelledby={{this.labelledBy}} aria-label={{@label}} disabled={{@disabled}} {{this.trigger}} ...attributes>\n\t<span id={{this.valueId}} class=\"canon-menu-cell-title\">{{this.text}}</span>\n\t<span class=\"canon-menu-cell-icon\" aria-hidden=\"true\"><ChevronsUpDown /></span>\n</button>\n<div id={{this.id}} class=\"canon-popover canon-aspect-popover\" popover=\"auto\" role=\"dialog\" aria-label=\"Aspect ratio\">\n\t<div class=\"canon-aspect-popover-preview\" aria-hidden=\"true\">\n\t\t<span class=\"canon-aspect-popover-shape\" style={{this.previewStyle}}></span>\n\t</div>\n\t<CanonRows>\n\t\t{{#if @presets}}\n\t\t\t<CanonSegmented class=\"canon-aspect-popover-presets\" @items={{this.presetTitles}} @selected={{this.presetIndex}} @onChange={{this.pickPreset}} />\n\t\t{{/if}}\n\t\t<CanonGrid @columns={{2}}>\n\t\t\t<CanonNumberField class=\"canon-aspect-popover-width\" @value={{this.width}} @min={{1}} @max={{this.max}} @label=\"Width\" @onChange={{this.setWidth}} />\n\t\t\t<CanonNumberField class=\"canon-aspect-popover-height\" @value={{this.height}} @min={{1}} @max={{this.max}} @label=\"Height\" @onChange={{this.setHeight}} />\n\t\t</CanonGrid>\n\t\t<CanonRow @title={{this.text}} @detail={{this.shape}} @form=\"flush\">\n\t\t\t<CanonButton class=\"canon-aspect-popover-swap\" @kind=\"cell\" @text=\"Swap\" @icon={{Swap}} @disabled={{this.square}} @onClick={{this.swap}} />\n\t\t</CanonRow>\n\t</CanonRows>\n</div>", {
      strictMode: true,
      scope: () => ({
        ChevronsUpDown,
        CanonRows,
        CanonSegmented,
        CanonGrid,
        CanonNumberField,
        CanonRow,
        CanonButton,
        Swap
      })
    }), this);
  }
}

export { CanonAspectPopover as default, fitRatio, ratioText, sameRatio, shapeOf };
//# sourceMappingURL=canon-aspect-popover.js.map
