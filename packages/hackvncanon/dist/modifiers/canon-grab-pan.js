import { modifier } from 'ember-modifier';
import { capture } from '../lib/motion.js';

/**
 * A drag in any direction that begins only on a handle (CanonGrabPan). A
 * touch that lands on a handle does not scroll the page; one anywhere else
 * does.
 */
var grabPan = modifier((element, _, {
  grabs,
  onBegin,
  onMove,
  onEnd
}) => {
  let pointer;
  const local = (x, y) => {
    const box = element.getBoundingClientRect();
    return {
      x: x - box.left,
      y: y - box.top
    };
  };
  // touch-action is fixed per element, so a handle's touch cancels scrolling here
  const onTouch = event => {
    const touch = event.touches[0];
    if (event.touches.length === 1 && touch && grabs(local(touch.clientX, touch.clientY))) event.preventDefault();
  };
  const onDown = event => {
    if (pointer !== undefined || event.button !== 0) return;
    if (!grabs(local(event.clientX, event.clientY))) return;
    pointer = event.pointerId;
    capture(element, event.pointerId);
    onBegin?.(event);
  };
  const onPointerMove = event => {
    if (event.pointerId === pointer) onMove?.(event);
  };
  const onUp = event => {
    if (event.pointerId !== pointer) return;
    pointer = undefined;
    onEnd?.(event);
  };
  element.addEventListener('touchstart', onTouch, {
    passive: false
  });
  element.addEventListener('pointerdown', onDown);
  element.addEventListener('pointermove', onPointerMove);
  element.addEventListener('pointerup', onUp);
  element.addEventListener('pointercancel', onUp);
  return () => {
    element.removeEventListener('touchstart', onTouch);
    element.removeEventListener('pointerdown', onDown);
    element.removeEventListener('pointermove', onPointerMove);
    element.removeEventListener('pointerup', onUp);
    element.removeEventListener('pointercancel', onUp);
  };
});

export { grabPan as default };
//# sourceMappingURL=canon-grab-pan.js.map
