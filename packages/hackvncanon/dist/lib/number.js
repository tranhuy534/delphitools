function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

/** An integer typed into a field, or undefined for anything that is not one. */
function parseInteger(text) {
  const trimmed = text.trim();
  if (!/^[-+]?\d+$/.test(trimmed)) return undefined;
  const value = Number(trimmed);
  return Number.isSafeInteger(value) ? value : undefined;
}

/** A decimal typed into a field; a comma counts as the decimal point. */
function parseDecimal(text) {
  const trimmed = text.trim().replace(',', '.');
  if (!/^[-+]?(\d+\.?\d*|\.\d+)$/.test(trimmed)) return undefined;
  return Number(trimmed);
}

/** Rounded to `decimals` places, then clamped. */
function roundDecimal(value, decimals, min, max) {
  const grain = 10 ** decimals;
  return clamp(Math.round(value * grain) / grain, min, max);
}
const formats = new Map();

/** Up to `decimals` places, trailing zeros dropped, no grouping, a full stop. */
function formatDecimal(value, decimals) {
  let format = formats.get(decimals);
  if (!format) {
    format = new Intl.NumberFormat('en-US', {
      maximumFractionDigits: decimals,
      useGrouping: false
    });
    formats.set(decimals, format);
  }
  return format.format(value);
}

/**
 * Snaps to multiples of `step` above `min` and clamps (CanonSlider). No step
 * or a step of 0 only clamps.
 */
function snap(raw, min, max, step) {
  const value = clamp(raw, min, max);
  if (!step || step <= 0) return value;
  return Math.min(max, min + Math.round((value - min) / step) * step);
}

/**
 * Pointer distance from the track, in px, at which dragging slows to a half,
 * a quarter and a tenth: pull away from the slider for fine control.
 */
const fineTiers = [{
  distance: 60,
  speed: 0.5
}, {
  distance: 120,
  speed: 0.25
}, {
  distance: 180,
  speed: 0.1
}];
function dragSpeed(distance) {
  return [...fineTiers].reverse().find(tier => distance >= tier.distance)?.speed ?? 1;
}

export { clamp, dragSpeed, fineTiers, formatDecimal, parseDecimal, parseInteger, roundDecimal, snap };
//# sourceMappingURL=number.js.map
