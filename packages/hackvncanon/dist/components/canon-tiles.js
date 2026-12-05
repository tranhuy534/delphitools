import "./canon-tiles.css"
import Component from '@glimmer/component';
import { tracked } from '@glimmer/tracking';
import { modifier } from 'ember-modifier';
import CanonBar from './canon-bar.js';
import CanonGrid from './canon-grid.js';
import '../tokens-a16WLreD.js';
import { precompileTemplate } from '@ember/template-compilation';
import { setComponentTemplate } from '@ember/component';
import { g, i } from 'decorator-transforms/runtime-esm';

;

/** Least width of a tile; the grid never goes below two columns. */const tileWidth = 168;
/**
 * Read-only values as a hairline grid of tiles, label over value. As many
 * columns as fit; a short last row stretches its last tile.
 */
class CanonTiles extends Component {
  static {
    g(this.prototype, "columns", [tracked], function () {
      return 2;
    });
  }
  #columns = (i(this, "columns"), void 0);
  measure = modifier(element => {
    let frame = 0;
    // a new column count changes the height; set it next frame, outside this observation
    const observer = new ResizeObserver(([entry]) => {
      const width = entry?.contentRect.width ?? 0;
      const columns = Math.max(2, Math.floor(width / tileWidth));
      cancelAnimationFrame(frame);
      if (columns !== this.columns) frame = requestAnimationFrame(() => this.columns = columns);
    });
    observer.observe(element);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  });
  static {
    setComponentTemplate(precompileTemplate("<div class=\"canon-tiles\" {{this.measure}} ...attributes>\n\t<CanonGrid @columns={{this.columns}}>\n\t\t{{#each @items as |item|}}\n\t\t\t<div class=\"canon-tiles-tile\">\n\t\t\t\t<span class=\"canon-tiles-label\">{{item.label}}</span>\n\t\t\t\t<span class=\"canon-tiles-value\">{{item.value}}</span>\n\t\t\t\t{{#if (isLevel item.level)}}\n\t\t\t\t\t<CanonBar class=\"canon-tiles-level\" @share={{item.level}} />\n\t\t\t\t{{/if}}\n\t\t\t</div>\n\t\t{{/each}}\n\t</CanonGrid>\n</div>", {
      strictMode: true,
      scope: () => ({
        CanonGrid,
        isLevel,
        CanonBar
      })
    }), this);
  }
}
function isLevel(level) {
  return level !== undefined;
}

export { CanonTiles as default, tileWidth };
//# sourceMappingURL=canon-tiles.js.map
