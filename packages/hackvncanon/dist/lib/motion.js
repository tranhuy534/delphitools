/** Press and release feel shared by every canon control (CanonMotion). */
const motion = {
  pressScale: 0.97,
  /** Sink in px at the edge of a square control of the same area. */
  tiltDepth: 11,
  maxTiltDegrees: 22,
  perspective: 600,
  pressMs: 80,
  releaseMs: 450,
  releaseDamping: 0.45,
  /** Tilt while held follows the pointer this fast. */
  followMs: 50
};

/**
 * Transform for a control pressed at (x, y) in its own box; no point presses
 * the centre with no lean. The edge under the pointer sinks.
 */
function pressedTransform(width, height, point) {
  const scale = `scale(${motion.pressScale})`;
  if (!point) return `perspective(${motion.perspective}px) ${scale}`;
  const halfW = Math.max(width / 2, 1);
  const halfH = Math.max(height / 2, 1);
  const clamp = v => Math.min(Math.max(v, -1), 1);
  const x = clamp((point.x - halfW) / halfW);
  const y = clamp((point.y - halfH) / halfH);
  const angle = Math.min(motion.maxTiltDegrees * Math.PI / 180, Math.asin(Math.min(1, motion.tiltDepth / Math.sqrt(halfW * halfH))));
  return `perspective(${motion.perspective}px) rotateY(${round(x * angle)}rad) rotateX(${round(-y * angle)}rad) ${scale}`;
}

/**
 * A CSS linear() easing for a spring from rest that settles within the
 * animation's duration, as UIView's usingSpringWithDamping does.
 */
function springEasing(damping, samples = 40) {
  // ponytail: settle threshold 1 %, UIKit's exact constant is not published
  const omega = Math.log(100) / damping;
  const damped = omega * Math.sqrt(1 - damping * damping);
  const points = Array.from({
    length: samples + 1
  }, (_, i) => {
    if (i === samples) return 1;
    const t = i / samples;
    const decay = Math.exp(-damping * omega * t);
    return 1 - decay * (Math.cos(damped * t) + damping * omega / damped * Math.sin(damped * t));
  });
  return `linear(${points.map(round).join(', ')})`;
}
function round(value) {
  return Math.round(value * 10000) / 10000;
}

/** Travel in px before a sideways pan judges the direction, and how many times the sideways travel must exceed the vertical. */
const sidewaysJudgement = {
  travel: 6,
  ratio: 2
};

/** A tap that moves a CanonImageCompare divider springs there. */
const compareSpring = {
  ms: 450,
  damping: 0.7
};

/** CanonGlyphFlow: seconds for glyphs to settle. */
const glyphSettleMs = 450;

/** CanonGlyphFlow's settle curve: a damped spring with one overshoot, 0 to 1. */
function glyphEased(progress) {
  return progress >= 1 ? 1 : 1 - Math.exp(-7 * progress) * Math.cos(8 * progress);
}

/** A CSS linear() easing sampled from `curve` over 0 to 1. */
function curveEasing(curve, samples = 40) {
  const points = Array.from({
    length: samples + 1
  }, (_, i) => round(curve(i / samples)));
  return `linear(${points.join(', ')})`;
}

/** CanonDialog and CanonSheet: in and out, the CanonMathInput sheet's curves. */
const dialogMotion = {
  inMs: 350,
  outMs: 250,
  inEasing: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
  outEasing: 'cubic-bezier(0.4, 0, 1, 1)',
  /** A centred dialog grows from this scale. */
  scale: 0.96
};
function reducedMotion() {
  return matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** A popover, menu or tooltip fades and grows in from this scale when it opens; it closes at once. */
const popover = {
  ms: 120,
  scale: 0.97
};

/** Plays the opening of a popover on `panel`, unless motion is reduced. */
function popIn(panel) {
  if (reducedMotion()) return;
  panel.animate([{
    opacity: 0,
    transform: `scale(${popover.scale})`
  }, {
    opacity: 1,
    transform: 'none'
  }], {
    duration: popover.ms,
    easing: 'ease-out'
  });
}

/**
 * Captures the pointer for a drag and keeps a text selection from starting
 * until the press ends: WebKit selects the text a captured drag crosses and
 * scrolls to follow it. A pointer already gone, as a synthetic event's is,
 * makes Firefox throw, so it is not captured.
 */
function capture(element, pointerId) {
  try {
    element.setPointerCapture(pointerId);
  } catch {
    // the pointer ended before the capture
  }
  const done = new AbortController();
  document.addEventListener('selectstart', event => event.preventDefault(), {
    signal: done.signal
  });
  const release = event => {
    if (event.pointerId === pointerId) done.abort();
  };
  for (const type of ['pointerup', 'pointercancel']) window.addEventListener(type, release, {
    capture: true,
    signal: done.signal
  });
}

export { capture, compareSpring, curveEasing, dialogMotion, glyphEased, glyphSettleMs, motion, popIn, popover, pressedTransform, reducedMotion, sidewaysJudgement, springEasing };
//# sourceMappingURL=motion.js.map
