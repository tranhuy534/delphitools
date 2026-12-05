/** Seconds a CanonToast stays after the last show. */
const toastHold = 1.4;

/** The copied value, when it is one short line. */
function toastDetail(detail) {
  if (detail === undefined || detail.includes('\n') || detail.length > 48) return undefined;
  return detail;
}

/**
 * Where the toast's bottom centre goes: centred on the column, at its bottom,
 * or above a pointer that landed near that bottom.
 */
function placeToast(column, height, pointer) {
  let bottom = column.bottom;
  if (pointer && pointer.y > bottom - height - 28 && pointer.y < column.bottom + 28 && pointer.x >= column.left && pointer.x <= column.right) {
    bottom = pointer.y - 36;
  }
  return {
    x: (column.left + column.right) / 2,
    bottom
  };
}

export { placeToast, toastDetail, toastHold };
//# sourceMappingURL=toast.js.map
