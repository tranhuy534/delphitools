import "./canon-switch.css"
import Component from '@glimmer/component';
import { tracked } from '@glimmer/tracking';
import { on } from '@ember/modifier';
import '../tokens-a16WLreD.js';
import { precompileTemplate } from '@ember/template-compilation';
import { setComponentTemplate } from '@ember/component';
import { g, i } from 'decorator-transforms/runtime-esm';

;

/** An on/off switch: a native checkbox with the switch role. */class CanonSwitch extends Component {
  static {
    g(this.prototype, "flipped", [tracked]);
  }
  #flipped = (i(this, "flipped"), void 0); // a flip holds until the on arg changes
  get on() {
    const {
      flipped
    } = this;
    return flipped && flipped.over === this.args.on ? flipped.on : this.args.on ?? false;
  }
  change = event => {
    const on = event.target.checked;
    this.flipped = {
      on,
      over: this.args.on
    };
    this.args.onChange?.(on);
  };
  static {
    setComponentTemplate(precompileTemplate("<input type=\"checkbox\" role=\"switch\" class=\"canon-switch\" checked={{this.on}} aria-checked={{if this.on \"true\" \"false\"}} disabled={{@disabled}} ...attributes {{on \"change\" this.change}} />", {
      strictMode: true,
      scope: () => ({
        on
      })
    }), this);
  }
}

export { CanonSwitch as default };
//# sourceMappingURL=canon-switch.js.map
