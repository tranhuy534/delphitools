import "./canon-sidebar-row.css"
import Component from '@glimmer/component';
import { on } from '@ember/modifier';
import '../tokens-a16WLreD.js';
import { precompileTemplate } from '@ember/template-compilation';
import { setComponentTemplate } from '@ember/component';

;

/** One navigation row of a CanonSidebar: an icon cell and a title cell (SidebarRow). */class CanonSidebarRow extends Component {
  get light() {
    return this.args.light ?? 'neutral';
  }
  get current() {
    return this.args.selected ? 'page' : undefined;
  }
  click = event => this.args.onClick?.(event);
  static {
    setComponentTemplate(precompileTemplate("{{#if @href}}\n\t<a href={{@href}} class=\"canon-sidebar-row canon-sidebar-row--{{this.light}}\" aria-current={{this.current}} {{on \"click\" this.click}} ...attributes>\n\t\t<span class=\"canon-sidebar-row-icon\" aria-hidden=\"true\">\n\t\t\t{{#if @icon}}<@icon />{{/if}}\n\t\t</span>\n\t\t<span class=\"canon-sidebar-row-title\">{{@title}}</span>\n\t</a>\n{{else}}\n\t<button type=\"button\" class=\"canon-sidebar-row canon-sidebar-row--{{this.light}}\" aria-current={{this.current}} {{on \"click\" this.click}} ...attributes>\n\t\t<span class=\"canon-sidebar-row-icon\" aria-hidden=\"true\">\n\t\t\t{{#if @icon}}<@icon />{{/if}}\n\t\t</span>\n\t\t<span class=\"canon-sidebar-row-title\">{{@title}}</span>\n\t</button>\n{{/if}}", {
      strictMode: true,
      scope: () => ({
        on
      })
    }), this);
  }
}

export { CanonSidebarRow as default };
//# sourceMappingURL=canon-sidebar-row.js.map
