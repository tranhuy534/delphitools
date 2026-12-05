import "./canon-command.css"
import Component from '@glimmer/component';
import { tracked, cached } from '@glimmer/tracking';
import { fn } from '@ember/helper';
import { on } from '@ember/modifier';
import { guidFor } from '@ember/object/internals';
import CanonEmptyRow from './canon-empty-row.js';
import CanonHeading from './canon-heading.js';
import CanonIcon from './canon-icon.js';
import CanonRows from './canon-rows.js';
import { rank, step } from '../lib/command.js';
import '../tokens-a16WLreD.js';
import { Search } from 'lucide-static';
import { precompileTemplate } from '@ember/template-compilation';
import { setComponentTemplate } from '@ember/component';
import templateOnly from '@ember/component/template-only';
import { g, i, n } from 'decorator-transforms/runtime-esm';

;

const SearchIcon = setComponentTemplate(precompileTemplate("<CanonIcon @svg={{search}} />", {
  strictMode: true,
  scope: () => ({
    CanonIcon,
    search: Search
  })
}), templateOnly());
/**
 * The search and command palette (the macOS Omnibox): a combobox field over
 * a listbox of grouped rows. Focus stays in the field; the arrow keys move
 * the active row, wrapping, Enter selects it, Escape clears the query.
 */
class CanonCommand extends Component {
  static {
    g(this.prototype, "query", [tracked], function () {
      return '';
    });
  }
  #query = (i(this, "query"), void 0);
  static {
    g(this.prototype, "chosen", [tracked], function () {
      return -1;
    });
  }
  #chosen = (i(this, "chosen"), void 0);
  /** Row index the keys or the pointer moved to; -1 is the first enabled row. */
  listId = `${guidFor(this)}-list`;
  get label() {
    return this.args.label ?? 'Search';
  }
  get groups() {
    let index = 0;
    return rank(this.args.items, this.query).map((group, number) => ({
      name: group.name,
      headingId: `${this.listId}-group-${number}`,
      rows: group.items.map(item => ({
        item,
        index,
        id: `${this.listId}-${index++}`
      }))
    }));
  }
  static {
    n(this.prototype, "groups", [cached]);
  }
  get rows() {
    return this.groups.flatMap(group => group.rows);
  }
  get activeIndex() {
    const rows = this.rows;
    if (rows[this.chosen] && !rows[this.chosen].item.disabled) return this.chosen;
    return rows.findIndex(row => !row.item.disabled);
  }
  get activeId() {
    return this.rows[this.activeIndex]?.id;
  }
  isActive = row => row.index === this.activeIndex;
  input = event => {
    this.setQuery(event.target.value);
  };
  setQuery(query) {
    this.query = query;
    this.chosen = -1;
    this.args.onQuery?.(query);
  }
  pick = item => {
    if (!item.disabled) this.args.onSelect?.(item);
  };
  hover = index => {
    if (index !== this.chosen && !this.rows[index]?.item.disabled) this.chosen = index;
  };
  keydown = event => {
    if (event.isComposing) return;
    const delta = event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0;
    if (delta) {
      event.preventDefault();
      const enabled = this.rows.filter(row => !row.item.disabled);
      const at = enabled.findIndex(row => row.index === this.activeIndex);
      const next = enabled[step(at, delta, enabled.length)];
      if (!next) return;
      this.chosen = next.index;
      document.getElementById(next.id)?.scrollIntoView({
        block: 'nearest'
      });
    } else if (event.key === 'Enter') {
      const row = this.rows[this.activeIndex];
      if (!row) return;
      event.preventDefault();
      this.pick(row.item);
    } else if (event.key === 'Escape' && this.query) {
      // precedes dialog close request
      event.preventDefault();
      this.setQuery('');
    }
  };
  static {
    setComponentTemplate(precompileTemplate("<CanonRows @framed={{@framed}} class=\"canon-command\" ...attributes>\n\t<div class=\"canon-command-bar\">\n\t\t<span class=\"canon-command-search\" aria-hidden=\"true\"><SearchIcon /></span>\n\t\t<input class=\"canon-command-input\" type=\"text\" role=\"combobox\" aria-label={{this.label}} aria-expanded=\"true\" aria-controls={{this.listId}} aria-autocomplete=\"list\" aria-activedescendant={{this.activeId}} autocomplete=\"off\" spellcheck=\"false\" placeholder={{@placeholder}} value={{this.query}} {{on \"input\" this.input}} {{on \"keydown\" this.keydown}} />\n\t</div>\n\t<div class=\"canon-command-list\" role=\"listbox\" id={{this.listId}} aria-label={{this.label}} hidden={{unless this.rows.length true}}>\n\t\t{{#each this.groups as |group|}}\n\t\t\t<div class=\"canon-command-group\" role=\"group\" aria-labelledby={{if group.name group.headingId}}>\n\t\t\t\t{{#if group.name}}\n\t\t\t\t\t<CanonHeading @text={{group.name}} id={{group.headingId}} role=\"presentation\" />\n\t\t\t\t{{/if}}\n\t\t\t\t{{#each group.rows as |row|}}\n\t\t\t\t\t{{!-- template-lint-disable no-invalid-interactive require-context-role require-presentational-children --}}\n\t\t\t\t\t<div class=\"canon-command-item\n\t\t\t\t\t\t\t{{if row.item.answer \"canon-command-item--answer\"}}\" role=\"option\" id={{row.id}} aria-selected={{if (this.isActive row) \"true\" \"false\"}} aria-disabled={{if row.item.disabled \"true\"}} data-active={{if (this.isActive row) \"\"}} {{on \"click\" (fn this.pick row.item)}} {{on \"pointermove\" (fn this.hover row.index)}}>\n\t\t\t\t\t\t{{#let row.item.icon as |Icon|}}\n\t\t\t\t\t\t\t{{#if Icon}}\n\t\t\t\t\t\t\t\t<span class=\"canon-command-icon\" aria-hidden=\"true\"><Icon /></span>\n\t\t\t\t\t\t\t{{/if}}\n\t\t\t\t\t\t{{/let}}\n\t\t\t\t\t\t<span class=\"canon-command-text\">\n\t\t\t\t\t\t\t<span class=\"canon-command-title\">{{row.item.title}}</span>\n\t\t\t\t\t\t\t{{#if row.item.detail}}\n\t\t\t\t\t\t\t\t<span class=\"canon-command-detail\">{{row.item.detail}}</span>\n\t\t\t\t\t\t\t{{/if}}\n\t\t\t\t\t\t</span>\n\t\t\t\t\t\t{{#if row.item.shortcut}}\n\t\t\t\t\t\t\t<span class=\"canon-command-keys\">\n\t\t\t\t\t\t\t\t{{#each row.item.shortcut as |key|}}\n\t\t\t\t\t\t\t\t\t<span class=\"canon-command-key\">{{key}}</span>\n\t\t\t\t\t\t\t\t{{/each}}\n\t\t\t\t\t\t\t</span>\n\t\t\t\t\t\t{{else if (this.isActive row)}}\n\t\t\t\t\t\t\t<span class=\"canon-command-enter\" aria-hidden=\"true\">\u21B5</span>\n\t\t\t\t\t\t{{/if}}\n\t\t\t\t\t</div>\n\t\t\t\t{{/each}}\n\t\t\t</div>\n\t\t{{/each}}\n\t</div>\n\t{{#unless this.rows.length}}\n\t\t<CanonEmptyRow @text={{if @empty @empty \"No results\"}} class=\"canon-command-empty\" role=\"status\" />\n\t{{/unless}}\n</CanonRows>", {
      strictMode: true,
      scope: () => ({
        CanonRows,
        SearchIcon,
        on,
        CanonHeading,
        fn,
        CanonEmptyRow
      })
    }), this);
  }
}

export { CanonCommand as default };
//# sourceMappingURL=canon-command.js.map
