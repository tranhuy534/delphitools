/** 1024-based, one decimal from KB up: 512 B, 1.5 KB, 3.0 MB. */
function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** Negative means smaller than the original. */
function savingsPercent(before, after) {
  if (before <= 0) return 0;
  return Math.round((after - before) / before * 100);
}

/** The saving without its unit: −60, +50, ±0. */
function savingsFigure(before, after) {
  const saving = savingsPercent(before, after);
  if (saving === 0) return '±0';
  return `${saving < 0 ? '−' : '+'}${Math.abs(saving)}`;
}
function compressionScale(before, after) {
  const known = before > 0 && after > 0;
  return {
    known,
    grew: after > before,
    share: known ? Math.min(1, after / before) : 0,
    figure: known ? savingsFigure(before, after) : '—',
    unit: known ? '%' : undefined
  };
}

/** A bar's label: the name, two spaces and the size when there is one. */
function barLabel(label, bytes) {
  return bytes > 0 ? `${label}  ${formatBytes(bytes)}` : label;
}

/** Spare room the fill must have beside its label for the label to sit inside it. */
const labelSpare = 20;

export { barLabel, compressionScale, formatBytes, labelSpare, savingsFigure, savingsPercent };
//# sourceMappingURL=compression.js.map
