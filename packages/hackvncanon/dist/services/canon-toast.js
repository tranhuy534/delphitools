import Service from '@ember/service';
import { tracked } from '@glimmer/tracking';
import { toastDetail, toastHold } from '../lib/toast.js';
import { g, i } from 'decorator-transforms/runtime-esm';

class CanonToastService extends Service {
  static {
    g(this.prototype, "detail", [tracked]);
  }
  #detail = (i(this, "detail"), void 0);
  static {
    g(this.prototype, "visible", [tracked], function () {
      return false;
    });
  }
  #visible = (i(this, "visible"), void 0);
  static {
    g(this.prototype, "shown", [tracked], function () {
      return 0;
    });
  }
  #shown = (i(this, "shown"), void 0);
  /** Counts shows, so the outlet can tell a repeat from a first show. */
  lastPointer;
  #timer;
  constructor(...args) {
    super(...args);
    document.addEventListener('pointerdown', this.#note, {
      capture: true,
      passive: true
    });
  }
  #note = event => {
    this.lastPointer = {
      x: event.clientX,
      y: event.clientY,
      target: event.target instanceof Element ? event.target : null
    };
  };

  /** Shows the toast; the detail appears when it is one short line. */
  show(detail) {
    this.detail = toastDetail(detail);
    this.visible = true;
    this.shown += 1;
    window.clearTimeout(this.#timer);
    this.#timer = window.setTimeout(() => {
      this.visible = false;
    }, toastHold * 1000);
  }

  /** Copies `text` and confirms with the toast. Nothing shows if the write fails. */
  async copy(text) {
    try {
      await this.write(text);
    } catch {
      return;
    }
    this.show(text);
  }
  write(text) {
    return navigator.clipboard.writeText(text);
  }
  willDestroy() {
    super.willDestroy();
    window.clearTimeout(this.#timer);
    document.removeEventListener('pointerdown', this.#note, {
      capture: true
    });
  }
}

export { CanonToastService as default };
//# sourceMappingURL=canon-toast.js.map
