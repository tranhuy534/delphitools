import "./canon-window.css"
import Component from '@glimmer/component';
import { on } from '@ember/modifier';
import { guidFor } from '@ember/object/internals';
import '../tokens-a16WLreD.js';
import { precompileTemplate } from '@ember/template-compilation';
import { setComponentTemplate } from '@ember/component';

;

/**
 * Desktop-style window chrome (MainWindow): a title bar, an optional menu
 * bar, then the sidebar beside the detail. Fills its container.
 */
class CanonWindow extends Component {
  titleId = `${guidFor(this)}-title`;
  get labelledBy() {
    return this.args.title ? this.titleId : undefined;
  }
  get controls() {
    const {
      onClose,
      onMinimise,
      onZoom
    } = this.args;
    return onClose !== undefined || onMinimise !== undefined || onZoom !== undefined;
  }
  close = () => this.args.onClose?.();
  minimise = () => this.args.onMinimise?.();
  zoom = () => this.args.onZoom?.();
  static {
    setComponentTemplate(precompileTemplate("<section class=\"canon-window\n\t\t{{if @framed \"canon-window--framed\"}}\" aria-labelledby={{this.labelledBy}} ...attributes>\n\t<header class=\"canon-window-bar\">\n\t\t{{#if this.controls}}\n\t\t\t<div class=\"canon-window-controls\">\n\t\t\t\t<button type=\"button\" class=\"canon-window-control canon-window-control--close\" aria-label=\"Close\" disabled={{if @onClose false true}} {{on \"click\" this.close}}></button>\n\t\t\t\t<button type=\"button\" class=\"canon-window-control canon-window-control--minimise\" aria-label=\"Minimise\" disabled={{if @onMinimise false true}} {{on \"click\" this.minimise}}></button>\n\t\t\t\t<button type=\"button\" class=\"canon-window-control canon-window-control--zoom\" aria-label=\"Zoom\" disabled={{if @onZoom false true}} {{on \"click\" this.zoom}}></button>\n\t\t\t</div>\n\t\t{{/if}}\n\t\t<div class=\"canon-window-title\" id={{this.titleId}}>{{@title}}</div>\n\t\t{{#if (has-block \"toolbar\")}}\n\t\t\t<div class=\"canon-window-toolbar\">{{yield to=\"toolbar\"}}</div>\n\t\t{{/if}}\n\t</header>\n\t{{#if (has-block \"menubar\")}}\n\t\t<div class=\"canon-window-menubar\">{{yield to=\"menubar\"}}</div>\n\t{{/if}}\n\t<div class=\"canon-window-body\">\n\t\t{{yield to=\"sidebar\"}}\n\t\t<div class=\"canon-window-main\">{{yield to=\"main\"}}</div>\n\t</div>\n</section>", {
      strictMode: true,
      scope: () => ({
        on
      })
    }), this);
  }
}

export { CanonWindow as default };
//# sourceMappingURL=canon-window.js.map
