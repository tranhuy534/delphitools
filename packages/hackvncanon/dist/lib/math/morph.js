const settleSeconds = 0.55;
function markKey(mark) {
  switch (mark.m) {
    case 'glyphs':
      return `g${mark.italic ? 'i' : 'u'}${mark.text}`;
    case 'rule':
      return 'rule';
    case 'paren':
      return mark.open ? '(' : ')';
    case 'corner':
      return (mark.floor ? 'floor' : 'ceil') + (mark.open ? '(' : ')');
    case 'radical':
      return 'root';
    case 'hole':
      return 'hole';
  }
}

/** Keys each atom by its mark and the count of that mark before it, so a glyph that stays keeps its key. */
function keyed(atoms, prefix, place = atom => ({
  atom,
  frame: atom.frame,
  alpha: 1
})) {
  const seen = new Map();
  return atoms.map(atom => {
    const base = `${prefix}|${markKey(atom.mark)}`;
    const count = seen.get(base) ?? 0;
    seen.set(base, count + 1);
    return {
      key: `${base}#${count}`,
      placed: place(atom)
    };
  });
}

/** Damped spring with one overshoot, at progress 0 to 1. */
function eased(progress) {
  return 1 - Math.exp(-7 * progress) * Math.cos(9 * progress);
}

/** A CSS linear() easing sampling `eased`. */
function morphEasing(samples = 40) {
  const points = Array.from({
    length: samples + 1
  }, (_, i) => i === samples ? 1 : Math.round(eased(i / samples) * 10000) / 10000);
  return `linear(${points.join(', ')})`;
}

/** A glyph run grows about its centre on the baseline, a shape about its centre. */
function grown(placed, scale) {
  const f = placed.frame;
  if (placed.atom.mark.m === 'glyphs') return {
    x: f.x + f.width * (1 - scale) / 2,
    y: f.y,
    width: f.width * scale,
    height: f.height * scale
  };
  return {
    x: f.x + f.width * (1 - scale) / 2,
    y: f.y + f.height * (1 - scale) / 2,
    width: f.width * scale,
    height: f.height * scale
  };
}

export { eased, grown, keyed, morphEasing, settleSeconds };
//# sourceMappingURL=morph.js.map
