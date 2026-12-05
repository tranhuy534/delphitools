import { Minus as Minus$1, Plus as Plus$1, ChevronsUpDown as ChevronsUpDown$1, ArrowRight as ArrowRight$1, Folder as Folder$1, Clipboard as Clipboard$1, Image, Pipette as Pipette$1 } from 'lucide-static';
import CanonIcon from '../components/canon-icon.js';
import { precompileTemplate } from '@ember/template-compilation';
import { setComponentTemplate } from '@ember/component';
import templateOnly from '@ember/component/template-only';

const Minus = setComponentTemplate(precompileTemplate("<CanonIcon @svg={{minus}} />", {
  strictMode: true,
  scope: () => ({
    CanonIcon,
    minus: Minus$1
  })
}), templateOnly());
const Plus = setComponentTemplate(precompileTemplate("<CanonIcon @svg={{plus}} />", {
  strictMode: true,
  scope: () => ({
    CanonIcon,
    plus: Plus$1
  })
}), templateOnly());
const ChevronsUpDown = setComponentTemplate(precompileTemplate("<CanonIcon @svg={{chevronsUpDown}} />", {
  strictMode: true,
  scope: () => ({
    CanonIcon,
    chevronsUpDown: ChevronsUpDown$1
  })
}), templateOnly());
const ArrowRight = setComponentTemplate(precompileTemplate("<CanonIcon @svg={{arrowRight}} />", {
  strictMode: true,
  scope: () => ({
    CanonIcon,
    arrowRight: ArrowRight$1
  })
}), templateOnly());
const Folder = setComponentTemplate(precompileTemplate("<CanonIcon @svg={{folder}} />", {
  strictMode: true,
  scope: () => ({
    CanonIcon,
    folder: Folder$1
  })
}), templateOnly());
const Clipboard = setComponentTemplate(precompileTemplate("<CanonIcon @svg={{clipboard}} />", {
  strictMode: true,
  scope: () => ({
    CanonIcon,
    clipboard: Clipboard$1
  })
}), templateOnly());
const Picture = setComponentTemplate(precompileTemplate("<CanonIcon @svg={{image}} />", {
  strictMode: true,
  scope: () => ({
    CanonIcon,
    image: Image
  })
}), templateOnly());
const Pipette = setComponentTemplate(precompileTemplate("<CanonIcon @svg={{pipette}} />", {
  strictMode: true,
  scope: () => ({
    CanonIcon,
    pipette: Pipette$1
  })
}), templateOnly());

export { ArrowRight, ChevronsUpDown, Clipboard, Folder, Minus, Picture, Pipette, Plus };
//# sourceMappingURL=control-icons.js.map
