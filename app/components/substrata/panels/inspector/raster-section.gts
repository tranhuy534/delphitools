import type { TOC } from '@ember/component/template-only';
import CanonButton from 'hackvncanon/components/canon-button';
import CanonHeading from 'hackvncanon/components/canon-heading';
import CanonRow from 'hackvncanon/components/canon-row';
import { IconSvg } from 'hack-vn/components/icon';
import type { RasterLayer } from 'hack-vn/lib/substrata/doc-model';
import { setCrop } from 'hack-vn/lib/substrata/layer-ops';
import { pickFrameImage } from 'hack-vn/lib/substrata/strata';

const size = (l: RasterLayer) => `${l.naturalWidth} × ${l.naturalHeight} px`;
const resetCrop = (l: RasterLayer) => () => setCrop(l.id, null);
const uncropped = (l: RasterLayer) => !l.crop;
const replace = (l: RasterLayer) => () => pickFrameImage(l.id);

const RasterSection: TOC<{ Args: { layer: RasterLayer } }> = <template>
	<CanonHeading @text="Hình ảnh" />
	<CanonRow @title="Kích thước">
		<span class="sub-ip-fact">{{size @layer}}</span>
	</CanonRow>
	{{#if @layer.stratum}}
		<CanonRow @title="Khung" @form="flush">
			<CanonButton
				@kind="cell"
				@text="Thay thế…"
				@icon={{component IconSvg name="image-plus"}}
				@onClick={{replace @layer}}
			/>
		</CanonRow>
	{{/if}}
	<CanonRow @title="Cắt ảnh" @form="flush">
		<CanonButton
			@kind="cell"
			@text="Đặt lại"
			@icon={{component IconSvg name="crop"}}
			@disabled={{uncropped @layer}}
			@onClick={{resetCrop @layer}}
		/>
	</CanonRow>
</template>;

export default RasterSection;

