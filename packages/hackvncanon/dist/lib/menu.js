/** A menu entry: an item, or a rule between groups. */

function isSeparator(entry) {
  return entry.kind === 'separator';
}
function menuRole(item) {
  if (item.kind === 'checkbox') return 'menuitemcheckbox';
  if (item.kind === 'radio') return 'menuitemradio';
  return 'menuitem';
}

/** `index` moved by `step` in a ring of `count`; -1 steps into the ring from outside. */
function wrap(index, step, count) {
  if (count <= 0) return -1;
  if (index < 0) return step >= 0 ? 0 : count - 1;
  return ((index + step) % count + count) % count;
}

/** Keys typed within this many ms of each other search as one string. */
const typeAheadMs = 500;

/**
 * The next title after `from` that starts with `typed`, ignoring case, or
 * -1. A longer string may match the item at `from` itself; one letter
 * typed again and again steps through the items it starts.
 */
function typeAhead(titles, typed, from) {
  const text = typed.toLowerCase();
  if (!text) return -1;
  const repeated = [...text].every(letter => letter === text[0]);
  const needle = repeated ? text[0] : text;
  const start = repeated ? from + 1 : Math.max(from, 0);
  const count = titles.length;
  for (let i = 0; i < count; i++) {
    const at = (start + i) % count;
    if (titles[at].toLowerCase().startsWith(needle)) return at;
  }
  return -1;
}

export { isSeparator, menuRole, typeAhead, typeAheadMs, wrap };
//# sourceMappingURL=menu.js.map
