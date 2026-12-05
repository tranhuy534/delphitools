/** Which side of the point a loupe sits on. */

/**
 * Where a loupe of `side` goes near `centre` in a view of `size`: up and to
 * the left, `gap` away, turned to the other side where it would come within
 * 8 px of the edge or above `top`, then kept inside. `sides` keeps the side
 * it was on, so a dragged loupe does not jump.
 */
function frame(centre, side, gap, size, top, sides) {
  const left = sides?.left ?? centre.x - gap - side >= 8;
  const above = sides?.above ?? centre.y - gap - side >= top;
  const x = left ? centre.x - gap - side : centre.x + gap;
  const y = above ? centre.y - gap - side : centre.y + gap;
  return {
    x: Math.min(Math.max(x, 8), size.width - side - 8),
    y: Math.min(Math.max(y, top), size.height - side - 8),
    width: side,
    height: side
  };
}

export { frame };
//# sourceMappingURL=loupe.js.map
