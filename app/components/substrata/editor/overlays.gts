import ColourRing from 'hack-vn/components/substrata/colour/ring';
import SettingsPage from 'hack-vn/components/substrata/pages/settings-page';
import Gallery from 'hack-vn/components/substrata/pages/gallery';
import ExportPopover from 'hack-vn/components/substrata/pages/export-popover';
import HelpOverlay from 'hack-vn/components/substrata/pages/help-overlay';
import Develop from 'hack-vn/components/substrata/develop/develop';
import LayerMenu from 'hack-vn/components/substrata/panels/layers/layer-menu';

import type { TOC } from '@ember/component/template-only';

const Overlays: TOC<{ Args: { phone: boolean } }> = <template>
	<ColourRing @phone={{@phone}} />
	<SettingsPage @phone={{@phone}} />
	<Gallery @phone={{@phone}} />
	<ExportPopover @phone={{@phone}} />
	<HelpOverlay @phone={{@phone}} />
	<Develop @phone={{@phone}} />
	<LayerMenu />
</template>;

export default Overlays;
