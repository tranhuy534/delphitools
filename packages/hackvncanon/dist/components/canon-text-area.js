import "./canon-text-area.css"
import { on } from '@ember/modifier';
import { htmlSafe } from '@ember/template';
import { modifier } from 'ember-modifier';
import '../tokens-a16WLreD.js';
import { precompileTemplate } from '@ember/template-compilation';
import { setComponentTemplate } from '@ember/component';
import templateOnly from '@ember/component/template-only';

;

// a model echo must not replace the text being typed
const show = modifier((area, [value]) => {
  if (document.activeElement !== area && area.value !== value) area.value = value;
});
function edited(onChange) {
  return event => onChange?.(event.target.value);
}
function height(px) {
  return px === undefined ? undefined : htmlSafe(`block-size: ${px}px`);
}
/** Multi-line monospaced input, wrapping, with its own scrolling. */
const CanonTextArea = setComponentTemplate(precompileTemplate("<textarea class=\"canon-text-area\" placeholder={{@placeholder}} autocomplete=\"off\" autocapitalize=\"off\" spellcheck=\"false\" style={{height @height}} ...attributes {{show (if @value @value \"\")}} {{on \"input\" (edited @onChange)}}></textarea>", {
  strictMode: true,
  scope: () => ({
    height,
    show,
    on,
    edited
  })
}), templateOnly());

export { CanonTextArea as default };
//# sourceMappingURL=canon-text-area.js.map
