import "./canon-lamps.css"
import { modifier } from 'ember-modifier';
import '../tokens-a16WLreD.js';
import { Play as Play$1, Pause as Pause$1, Repeat, CircleDot } from 'lucide-static';
import CanonIcon from './canon-icon.js';
import { precompileTemplate } from '@ember/template-compilation';
import { setComponentTemplate } from '@ember/component';
import templateOnly from '@ember/component/template-only';

;

const transportLamps = ['play', 'pause', 'loop'];
/** Milliseconds a lamp stays unlit when it blinks. */
const lampBlinkMs = 120;
const blink = modifier((element, [count]) => {
  const last = element.dataset['flashes'];
  element.dataset['flashes'] = String(count ?? 0);
  if (last === undefined || last === String(count ?? 0)) return;
  element.classList.add('canon-lamps-lamp--blink');
  const timer = window.setTimeout(() => element.classList.remove('canon-lamps-lamp--blink'), lampBlinkMs);
  return () => window.clearTimeout(timer);
});
const Play = setComponentTemplate(precompileTemplate("<CanonIcon @svg={{play}} />", {
  strictMode: true,
  scope: () => ({
    CanonIcon,
    play: Play$1
  })
}), templateOnly());
const Pause = setComponentTemplate(precompileTemplate("<CanonIcon @svg={{pause}} />", {
  strictMode: true,
  scope: () => ({
    CanonIcon,
    pause: Pause$1
  })
}), templateOnly());
const Loop = setComponentTemplate(precompileTemplate("<CanonIcon @svg={{repeat}} />", {
  strictMode: true,
  scope: () => ({
    CanonIcon,
    repeat: Repeat
  })
}), templateOnly());
const Record = setComponentTemplate(precompileTemplate("<CanonIcon @svg={{circleDot}} />", {
  strictMode: true,
  scope: () => ({
    CanonIcon,
    circleDot: CircleDot
  })
}), templateOnly());
const icons = {
  play: Play,
  pause: Pause,
  loop: Loop,
  record: Record
};
function has(list, lamp) {
  return list?.includes(lamp) ?? false;
}
function icon(lamp) {
  return icons[lamp];
}
function count(flashes, lamp) {
  return flashes?.[lamp];
}
/** Transport lamps: every icon is always present, lit while its state holds. Record lights red. */
const CanonLamps = setComponentTemplate(precompileTemplate("<span class=\"canon-lamps\" aria-hidden=\"true\" ...attributes>\n\t{{#each (if @lamps @lamps transportLamps) as |lamp|}}\n\t\t<span class=\"canon-lamps-lamp canon-lamps-lamp--{{lamp}}\n\t\t\t\t{{if (has @lit lamp) \"canon-lamps-lamp--lit\"}}\" {{blink (count @flashes lamp)}}>{{#let (icon lamp) as |Icon|}}<Icon />{{/let}}</span>\n\t{{/each}}\n</span>", {
  strictMode: true,
  scope: () => ({
    transportLamps,
    has,
    blink,
    count,
    icon
  })
}), templateOnly());

export { CanonLamps as default, lampBlinkMs, transportLamps };
//# sourceMappingURL=canon-lamps.js.map
