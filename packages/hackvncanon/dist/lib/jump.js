/** Index of the last heading whose top is at or above `top`, else 0. */
function litIndex(tops, top) {
  let lit = 0;
  tops.forEach((y, index) => {
    if (y <= top + 1) lit = index;
  });
  return lit;
}

/** Columns of the jump grid for a window `width` px wide. */
function jumpColumns(width) {
  return width >= 560 ? 3 : 2;
}

/** Delay in ms before tile `index` appears; a long list starts at the lit tile. */
function appearDelay(index, count, current = 0) {
  const origin = count > 30 ? current : 0;
  return 30 * Math.min(Math.abs(index - origin), 24);
}

export { appearDelay, jumpColumns, litIndex };
//# sourceMappingURL=jump.js.map
