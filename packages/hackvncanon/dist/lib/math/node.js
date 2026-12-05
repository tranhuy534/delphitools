/** Expressions in nerdamer's syntax as a tree (CanonMath.Node). */

const N = {
  number: v => ({
    k: 'number',
    v
  }),
  symbol: v => ({
    k: 'symbol',
    v
  }),
  word: v => ({
    k: 'word',
    v
  }),
  hole: {
    k: 'hole'
  },
  negate: a => ({
    k: 'negate',
    a
  }),
  sum: items => ({
    k: 'sum',
    items
  }),
  product: items => ({
    k: 'product',
    items
  }),
  quotient: (a, b) => ({
    k: 'quotient',
    a,
    b
  }),
  power: (a, b) => ({
    k: 'power',
    a,
    b
  }),
  call: (name, items) => ({
    k: 'call',
    name,
    items
  }),
  factorial: a => ({
    k: 'factorial',
    a
  }),
  relation: (op, a, b) => ({
    k: 'relation',
    op,
    a,
    b
  }),
  sub: (a, v) => ({
    k: 'sub',
    a,
    v
  }),
  list: items => ({
    k: 'list',
    items
  }),
  group: a => ({
    k: 'group',
    a
  }),
  derivative: (a, v) => ({
    k: 'derivative',
    a,
    v
  }),
  integral: (a, v) => ({
    k: 'integral',
    a,
    v
  })
};
function same(a, b) {
  return JSON.stringify(a) === JSON.stringify(b);
}
const functions = new Set(['sin', 'cos', 'tan', 'sec', 'csc', 'cot', 'asin', 'acos', 'atan', 'sinh', 'cosh', 'tanh', 'log', 'ln', 'log10', 'exp', 'sqrt', 'abs']);

/** Calls set as their own notation, with no function spacing. */
const structural = new Set(['sqrt', 'abs', 'floor', 'ceil', 'nthroot', 'cbrt', 'factorial', 'sum', 'product', 'defint', 'integrate', 'diff', 'limit']);

/** Inverse functions, set as the function with a raised −1. */
const inverses = new Set(['asin', 'acos', 'atan', 'asec', 'acsc', 'acot', 'asinh', 'acosh', 'atanh']);
const signs = {
  pi: 'π',
  Infinity: '∞',
  alpha: 'α',
  beta: 'β',
  gamma: 'γ',
  delta: 'δ',
  epsilon: 'ε',
  theta: 'θ',
  lambda: 'λ',
  mu: 'μ',
  sigma: 'σ',
  tau: 'τ',
  phi: 'φ',
  omega: 'ω'
};
function shown(symbol) {
  return signs[symbol] ?? symbol;
}
const letter = /^\p{L}$/u;
const isLetter = c => c !== undefined && letter.test(c);

/** Letters are italic; constants shown as signs (π, ∞, ∅) are upright. */
function isItalic(text) {
  return !['π', '∞', '∅'].includes(text) && [...text].every(c => isLetter(c));
}

// MARK: parsing

const digit = c => c >= '0' && c <= '9' || c === '.';
const nameChar = c => isLetter(c) || c === '_' || c >= '0' && c <= '9';
function tokenise(text) {
  const chars = [...text];
  const tokens = [];
  let i = 0;
  const scan = test => {
    const start = i;
    while (i < chars.length && test(chars[i])) i += 1;
    return chars.slice(start, i).join('');
  };
  while (i < chars.length) {
    const c = chars[i];
    if (/\s/u.test(c)) {
      i += 1;
    } else if (digit(c)) {
      tokens.push({
        t: 'number',
        v: scan(digit)
      });
    } else if (isLetter(c) || c === '_') {
      tokens.push({
        t: 'name',
        v: scan(nameChar)
      });
    } else {
      i += 1;
      if (c === '−') tokens.push({
        t: 'op',
        v: '-'
      });else if (['×', '·', '⋅'].includes(c)) tokens.push({
        t: 'op',
        v: '*'
      });else if (c === '÷') tokens.push({
        t: 'op',
        v: '/'
      });else if (c === '√') tokens.push({
        t: 'name',
        v: 'sqrt'
      });else tokens.push({
        t: 'op',
        v: c
      });
    }
  }
  return tokens;
}
class Parser {
  at = 0;
  tokens;
  constructor(tokens) {
    this.tokens = tokens;
  }
  get peek() {
    return this.tokens[this.at];
  }
  take(op) {
    const p = this.peek;
    if (p?.t !== 'op' || p.v !== op) return false;
    this.at += 1;
    return true;
  }

  /** Starts an operand that may follow another with no sign between: `2x`, `2(x+1)`. */
  get startsImplicitFactor() {
    const p = this.peek;
    if (!p) return false;
    return p.t !== 'op' || p.v === '(' || p.v === '[';
  }
  statement() {
    const left = this.expression();
    return this.take('=') ? N.relation('=', left, this.expression()) : left;
  }
  expression() {
    const terms = [this.term()];
    for (;;) {
      if (this.take('+')) terms.push(this.term());else if (this.take('-')) terms.push(N.negate(this.term()));else break;
    }
    return terms.length === 1 ? terms[0] : N.sum(terms);
  }
  term() {
    let node = this.unary();
    for (;;) {
      if (this.take('*')) node = multiply(node, this.unary());else if (this.take('/')) node = N.quotient(node, this.unary());else if (this.startsImplicitFactor) node = multiply(node, this.power());else return node;
    }
  }
  unary() {
    if (this.take('-')) return N.negate(this.unary());
    if (this.take('+')) return this.unary();
    return this.power();
  }

  // right associative
  power() {
    const base = this.postfix();
    return this.take('^') ? N.power(base, this.unary()) : base;
  }
  postfix() {
    let node = this.primary();
    while (this.take('!')) node = N.factorial(node);
    return node;
  }
  primary() {
    const p = this.peek;
    if (p?.t === 'number') {
      this.at += 1;
      return N.number(p.v);
    }
    if (p?.t === 'name') {
      this.at += 1;
      if (this.take('(')) return N.call(p.v, this.arguments(')'));
      if (functions.has(p.v) && this.startsImplicitFactor) return N.call(p.v, [this.power()]);
      return N.symbol(p.v);
    }
    if (this.take('(')) {
      const inner = this.statement();
      this.take(')');
      return inner;
    }
    if (this.take('[')) return N.list(this.arguments(']'));
    if (this.take('|')) {
      const inner = this.expression();
      this.take('|');
      return N.call('abs', [inner]);
    }
    return N.hole;
  }
  arguments(closing) {
    if (this.take(closing)) return [];
    const items = [this.statement()];
    while (this.take(',')) items.push(this.statement());
    this.take(closing);
    return items;
  }
}
function multiply(left, right) {
  return left.k === 'product' ? N.product([...left.items, right]) : N.product([left, right]);
}

/**
 * The tree of `text`; undefined when there is nothing, or when input is left
 * over that does not parse, such as an unopened bracket. An operand still to
 * be typed is a hole, a bracket still open is closed.
 */
function parse(text) {
  const tokens = tokenise(text);
  if (tokens.length === 0) return undefined;
  const parser = new Parser(tokens);
  const node = parser.statement();
  return parser.at === tokens.length ? node : undefined;
}

// MARK: presentation

const constants = new Set(['e', 'pi', 'i', 'Infinity']);
const half = N.quotient(N.number('1'), N.number('2'));
const one = N.number('1');

/**
 * A result as it is written by hand: powers of the variable falling, a
 * positive term first, negative powers and rational coefficients as
 * fractions, a power of a half as a root. Typed input is set as typed instead.
 */
function present(node) {
  switch (node.k) {
    case 'sum':
      {
        const flat = [];
        for (const term of node.items.map(present)) {
          if (term.k === 'sum') flat.push(...term.items);else flat.push(term);
        }
        const ordered = flat.map((n, i) => ({
          n,
          i,
          d: degree(n)
        })).sort((a, b) => a.d !== b.d ? b.d - a.d : a.i - b.i).map(e => e.n);
        if (isNegative(ordered[0])) {
          const positive = ordered.findIndex(n => !isNegative(n));
          if (positive >= 0) ordered.unshift(...ordered.splice(positive, 1));
        }
        return N.sum(ordered);
      }
    case 'product':
      return product(node.items.map(present));
    case 'power':
      {
        const base = present(node.a);
        const exponent = present(node.b);
        if (same(exponent, half)) return N.call('sqrt', [base]);
        if (exponent.k === 'negate') {
          const inner = exponent.a;
          const denominator = same(inner, one) ? base : same(inner, half) ? N.call('sqrt', [base]) : N.power(base, inner);
          return N.quotient(one, denominator);
        }
        return N.power(base, exponent);
      }
    case 'negate':
      {
        const inner = present(node.a);
        return inner.k === 'negate' ? inner.a : N.negate(inner);
      }
    case 'quotient':
      return product([N.quotient(present(node.a), present(node.b))]);
    case 'call':
      return N.call(node.name, node.items.map(present));
    case 'factorial':
      return N.factorial(present(node.a));
    case 'relation':
      return N.relation(node.op, present(node.a), present(node.b));
    case 'list':
      return N.list(node.items.map(present));
    default:
      return node;
  }
}

/** Factors split over a fraction bar, with the sign pulled out front and numbers before letters before functions. */
function product(factors) {
  let negative = false;
  const top = [];
  const bottom = [];
  const queue = [...factors];
  while (queue.length > 0) {
    let factor = queue.shift();
    while (factor.k === 'negate') {
      negative = !negative;
      factor = factor.a;
    }
    if (factor.k === 'product') {
      queue.unshift(...factor.items);
    } else if (factor.k === 'quotient') {
      let above = factor.a;
      while (above.k === 'negate') {
        negative = !negative;
        above = above.a;
      }
      if (above.k === 'product') top.push(...above.items);else if (!same(above, one)) top.push(above);
      if (factor.b.k === 'product') bottom.push(...factor.b.items);else bottom.push(factor.b);
    } else {
      top.push(factor);
    }
  }
  const joined = nodes => {
    const ordered = nodes.map((n, i) => ({
      n,
      i,
      r: rank(n)
    })).sort((a, b) => a.r !== b.r ? a.r - b.r : a.i - b.i).map(e => e.n);
    if (ordered.length === 0) return one;
    return ordered.length === 1 ? ordered[0] : N.product(ordered);
  };
  const body = bottom.length === 0 ? joined(top) : N.quotient(joined(top), joined(bottom));
  return negative ? N.negate(body) : body;
}
function rank(node) {
  if (node.k === 'number') return 0;
  if (node.k === 'symbol' && !constants.has(node.v)) return 1;
  if (node.k === 'power' && node.a.k === 'symbol' && node.b.k === 'number' && !constants.has(node.a.v)) return 1;
  if (node.k === 'sum') return 3;
  return 2;
}
function isNegative(node) {
  return node.k === 'negate';
}
function value(node) {
  switch (node.k) {
    case 'number':
      return Number(node.v);
    case 'negate':
      {
        const v = value(node.a);
        return v === undefined ? undefined : -v;
      }
    case 'quotient':
      {
        const top = value(node.a);
        const bottom = value(node.b);
        return top === undefined || bottom === undefined ? undefined : top / bottom;
      }
    default:
      return undefined;
  }
}

/** Total power of the letters in a term; constants and functions count nothing. */
function degree(node) {
  switch (node.k) {
    case 'symbol':
      return constants.has(node.v) ? 0 : 1;
    case 'negate':
    case 'factorial':
      return degree(node.a);
    case 'product':
      return node.items.reduce((sum, n) => sum + degree(n), 0);
    case 'quotient':
      return degree(node.a) - degree(node.b);
    case 'power':
      {
        const v = value(node.b);
        return v === undefined ? 0 : degree(node.a) * v;
      }
    case 'call':
      return node.name === 'sqrt' && node.items[0] ? degree(node.items[0]) / 2 : 0;
    case 'sum':
      return node.items.length ? Math.max(...node.items.map(degree)) : 0;
    default:
      return 0;
  }
}

export { N, degree, functions, inverses, isItalic, isLetter, parse, present, same, shown, structural };
//# sourceMappingURL=node.js.map
