import "./canon-colour-solid.css"
import Component from '@glimmer/component';
import { modifier } from 'ember-modifier';
import { createRenderer } from '../lib/colour-solid/shader.js';
import { SolidState, solidMotion } from '../lib/colour-solid/solid.js';
import { hex, takesBlackInk } from '../lib/colour.js';
import { capture } from '../lib/motion.js';
import { pointFor, spaceNames, colourAt } from '../lib/colour-space.js';
import { identity } from '../lib/colour-solid/vec.js';
import '../tokens-a16WLreD.js';
import { precompileTemplate } from '@ember/template-compilation';
import { setComponentTemplate } from '@ember/component';

;

/** Travel in px before a press becomes a drag, as UIPanGestureRecognizer's slop. */const dragSlop = 10;
/** Pointer history in ms used for the fling speed. */
const flingWindow = 100;
/** Ms without input before the solid starts to drift. */
const idleDelay = 4000;
/** Drift speed in radians per second. */
const driftRate = 0.08;
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const sameValues = (a, b) => a === b || !!a && !!b && a.length === b.length && a.every((v, i) => v === b[i]);
const css = c => `color(srgb ${c.map(v => v.toFixed(4)).join(' ')})`;
/**
 * A colour space drawn as a solid: drag to turn it, tap a face to pick the
 * colour there, drag from the pick to move it over the faces. The part of
 * the solid between the pick and the viewer is cut away. CMYK has four
 * channels: black is depth, and the CMY cube shrinks inside a wireframe of
 * black's range.
 */
class CanonColourSolid extends Component {
  state = new SolidState(this.args.space ?? 'rgb', this.args.point ?? pointFor(this.args.space ?? 'rgb', [0.12, 0.4, 0.15]), () => this.redraw());
  #synced;
  #root;
  #renderer;
  #frame = 0;
  #last;
  #valueText = '';
  #drifts = false;
  get label() {
    return spaceNames[this.args.space ?? 'rgb'];
  }
  redraw() {
    if (this.#root && !this.#frame) {
      this.#frame = requestAnimationFrame(this.#draw);
    }
  }
  #draw = now => {
    this.#frame = 0;
    const dt = this.#last === undefined ? 0 : Math.max(0, now - this.#last) / 1000;
    this.state.tick(dt);
    if (this.#drifts && this.state.dragsTurn) {
      // a hidden tab pauses frames
      this.state.turn(driftRate * Math.min(dt, 0.1), 0);
    }
    this.#last = this.state.animating || this.#drifts ? now : undefined;
    this.paint();
  };
  /** Draws the solid and places the overlays now. */
  paint() {
    const root = this.#root;
    if (!root) return;
    const width = root.clientWidth;
    const height = root.clientHeight;
    this.state.size = {
      width,
      height
    };
    const canvas = root.querySelector('canvas');
    const ratio = window.devicePixelRatio || 1;
    const pixels = [Math.round(width * ratio), Math.round(height * ratio)];
    if (canvas.width !== pixels[0] || canvas.height !== pixels[1]) {
      [canvas.width, canvas.height] = pixels;
    }
    if (width > 0 && height > 0) {
      this.#renderer?.draw(this.state.uniforms(...pixels), ...pixels);
    }
    place(root, this.state.overlays(), this.state.showsWhole);
    root.classList.toggle('canon-colour-solid--flat', !this.state.dragsTurn);
    const colour = colourAt(this.state.space, this.state.point);
    const name = this.args.closestName?.(colour);
    const text = name ? `${name}, ${hex(colour)}` : hex(colour);
    if (text !== this.#valueText) {
      this.#valueText = text;
      root.querySelector('output').textContent = text;
    }
  }
  #notify() {
    const {
      point,
      space
    } = this.state;
    this.args.onChange?.([...point], colourAt(space, point));
  }
  setup = modifier(root => {
    this.#root = root;
    const state = this.state;
    this.#renderer = createRenderer(root.querySelector('canvas'));
    root.dataset['gl'] = this.#renderer ? 'ready' : 'none';
    const resize = new ResizeObserver(() => this.redraw());
    resize.observe(root);
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let onScreen = false;
    let idle = 0;
    const rest = () => {
      this.#drifts = false;
      clearTimeout(idle);
      if (!onScreen || document.hidden || motion.matches) return;
      idle = window.setTimeout(() => {
        if (drag) {
          rest();
          return;
        }
        this.#drifts = true;
        this.redraw();
      }, idleDelay);
    };
    const seen = new IntersectionObserver(entries => {
      onScreen = entries.some(e => e.isIntersecting);
      rest();
    });
    seen.observe(root);
    document.addEventListener('visibilitychange', rest);
    const motionChanged = () => {
      state.animates = !motion.matches;
      rest();
    };
    motion.addEventListener('change', motionChanged);
    const local = e => {
      const box = root.getBoundingClientRect();
      return {
        x: (e.clientX - box.left) * root.clientWidth / (box.width || 1),
        y: (e.clientY - box.top) * root.clientHeight / (box.height || 1)
      };
    };
    let drag;
    const down = e => {
      rest();
      if (e.button !== 0 || drag) return;
      const at = local(e);
      const grabbed = state.grabs(at);
      drag = {
        id: e.pointerId,
        start: at,
        last: at,
        grabbed,
        active: false,
        picks: false,
        samples: [{
          t: e.timeStamp,
          ...at
        }]
      };
      if (grabbed) capture(root, e.pointerId);
    };
    const move = e => {
      rest();
      if (!drag || e.pointerId !== drag.id) return;
      const at = local(e);
      drag.samples.push({
        t: e.timeStamp,
        ...at
      });
      drag.samples = drag.samples.filter(s => e.timeStamp - s.t <= flingWindow);
      if (!drag.active) {
        const travel = Math.hypot(at.x - drag.start.x, at.y - drag.start.y);
        if (!drag.grabbed || travel < dragSlop) return;
        drag.active = true;
        state.stopSpin();
        drag.picks = state.nearPick(at) || !state.dragsTurn;
      }
      if (drag.picks) {
        // misses keep last pick
        if (state.pick(at)) this.#notify();
      } else {
        state.turn((at.x - drag.last.x) * solidMotion.turnRate, (at.y - drag.last.y) * solidMotion.turnRate);
      }
      drag.last = at;
    };
    const up = e => {
      rest();
      if (!drag || e.pointerId !== drag.id) return;
      const at = local(e);
      if (drag.active && !drag.picks) {
        const first = drag.samples.find(s => e.timeStamp - s.t <= flingWindow);
        const seconds = first ? (e.timeStamp - first.t) / 1000 : 0;
        if (first && seconds > 0) {
          state.startSpin((at.x - first.x) / seconds * solidMotion.turnRate, (at.y - first.y) / seconds * solidMotion.turnRate);
        }
      } else if (!drag.active && Math.hypot(at.x - drag.start.x, at.y - drag.start.y) < dragSlop && state.pick(at)) {
        this.#notify();
      }
      drag = undefined;
    };
    const cancel = () => drag = undefined;
    const key = e => {
      rest();
      const turns = {
        ArrowLeft: [-solidMotion.keyTurn, 0],
        ArrowRight: [solidMotion.keyTurn, 0],
        ArrowUp: [0, -solidMotion.keyTurn],
        ArrowDown: [0, solidMotion.keyTurn]
      };
      const turn = turns[e.key];
      if (!turn || !state.dragsTurn) return;
      e.preventDefault();
      state.stopSpin();
      state.turn(...turn);
    };
    root.addEventListener('pointerdown', down);
    root.addEventListener('pointermove', move);
    root.addEventListener('pointerup', up);
    root.addEventListener('pointercancel', cancel);
    root.addEventListener('keydown', key);
    this.paint();
    return () => {
      cancelAnimationFrame(this.#frame);
      this.#frame = 0;
      this.#root = undefined;
      this.#drifts = false;
      clearTimeout(idle);
      seen.disconnect();
      document.removeEventListener('visibilitychange', rest);
      resize.disconnect();
      motion.removeEventListener('change', motionChanged);
      root.removeEventListener('pointerdown', down);
      root.removeEventListener('pointermove', move);
      root.removeEventListener('pointerup', up);
      root.removeEventListener('pointercancel', cancel);
      root.removeEventListener('keydown', key);
      this.#renderer?.destroy();
      this.#renderer = undefined;
    };
  });
  update = modifier((_root, _positional, named) => {
    const state = this.state;
    const synced = this.#synced;
    // first arguments: no motion
    state.animates = synced !== undefined && !reducedMotion();
    const space = named.space ?? 'rgb';
    const pointChanged = !sameValues(named.point, synced?.point);
    if (space !== state.space) {
      state.setSpace(space);
      if (!pointChanged) queueMicrotask(() => this.#notify());
    }
    if (named.point && pointChanged && !sameValues(named.point, state.point)) {
      state.setPoint([...named.point], named.animated ?? false);
    }
    state.setVision(named.vision ?? identity, true);
    if (named.marks !== synced?.marks) state.setMarks([...(named.marks ?? [])]);
    state.setCutsAway(named.cutsAway ?? true);
    // controls order: ortho, then slice
    state.setOrtho(named.isOrtho ?? false);
    state.setSliceAxis(named.sliceAxis ?? null);
    state.setShowsWhole(named.showsWhole ?? false);
    state.animates = !reducedMotion();
    this.#synced = {
      space,
      point: named.point,
      marks: named.marks
    };
  });
  static {
    setComponentTemplate(precompileTemplate("<div class=\"canon-colour-solid\" tabindex=\"0\" role=\"group\" aria-label={{this.label}} {{this.setup}} {{this.update space=@space point=@point animated=@animated sliceAxis=@sliceAxis isOrtho=@isOrtho showsWhole=@showsWhole cutsAway=@cutsAway marks=@marks vision=@vision}} ...attributes>\n\t<canvas class=\"canon-colour-solid-canvas\"></canvas>\n\t<svg class=\"canon-colour-solid-wire\" aria-hidden=\"true\"><path /></svg>\n\t<div class=\"canon-colour-solid-overlay\" aria-hidden=\"true\">\n\t\t<span class=\"canon-colour-solid-marker canon-colour-solid-marker--pick\"></span>\n\t</div>\n\t<output class=\"canon-colour-solid-value\" aria-live=\"polite\"></output>\n\t<span class=\"canon-colour-solid-hint\" aria-hidden=\"true\">Drag to orbit</span>\n</div>", {
      strictMode: true
    }), this);
  }
}
/** Moves the markers, letters and wireframe to where the state puts them. */
function place(root, overlays, whole) {
  const layer = root.querySelector('.canon-colour-solid-overlay');
  const pick = layer.querySelector('.canon-colour-solid-marker--pick');
  mark(pick, overlays.pick.at, overlays.pick.colour);
  const marks = [...layer.querySelectorAll('.canon-colour-solid-marker--mark')];
  while (marks.length < overlays.marks.length) {
    const view = document.createElement('span');
    view.className = 'canon-colour-solid-marker canon-colour-solid-marker--mark';
    layer.insertBefore(view, pick);
    marks.push(view);
  }
  marks.forEach((view, i) => {
    const m = overlays.marks[i];
    if (m) mark(view, m.at, m.colour);else view.hidden = true;
  });
  const labels = [...layer.querySelectorAll('.canon-colour-solid-axis')];
  while (labels.length < overlays.labels.length) {
    const label = document.createElement('span');
    label.className = 'canon-colour-solid-axis';
    layer.prepend(label);
    labels.push(label);
  }
  labels.forEach((label, i) => {
    const l = overlays.labels[i];
    label.hidden = !l?.at || overlays.labelsHidden;
    if (!l?.at) return;
    label.textContent = l.letter;
    label.style.translate = `${l.at.x}px ${l.at.y}px`;
    // k fades with wireframe
    label.classList.toggle('canon-colour-solid-axis--depth', i === 3);
  });
  root.classList.toggle('canon-colour-solid--whole', whole);
  const path = root.querySelector('.canon-colour-solid-wire path');
  path.setAttribute('d', overlays.tesseract ?? '');
}
function mark(view, at, colour) {
  view.hidden = !at;
  if (!at) return;
  view.style.translate = `${at.x}px ${at.y}px`;
  view.style.backgroundColor = at.hidden ? '' : css(colour);
  view.dataset['ink'] = takesBlackInk(colour) ? 'black' : 'white';
  view.toggleAttribute('data-hollow', at.hidden);
}

export { CanonColourSolid as default };
//# sourceMappingURL=canon-colour-solid.js.map
