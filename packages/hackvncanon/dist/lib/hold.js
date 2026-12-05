import { tracked } from '@glimmer/tracking';
import { g, i } from 'decorator-transforms/runtime-esm';

class Hold {
  static {
    g(this.prototype, "current", [tracked]);
  }
  #current = (i(this, "current"), void 0);
  #basis = [];
  #dropped;

  /** The pick, unless an arg in `basis` changed since the last read. */
  read(...basis) {
    const {
      current
    } = this;
    if (basis.length !== this.#basis.length || basis.some((value, index) => value !== this.#basis[index])) {
      this.#basis = basis;
      this.#dropped = current;
    }
    return current && current !== this.#dropped ? current.value : undefined;
  }
  set(value) {
    this.current = {
      value
    };
  }
}

export { Hold };
//# sourceMappingURL=hold.js.map
