import type { TOC } from '@ember/component/template-only';
import CanonHeading from 'hackvncanon/components/canon-heading';
import CanonRows from 'hackvncanon/components/canon-rows';
import AtlasOpenIn from 'hack-vn/components/atlas-open-in';
import type { Tool } from 'hack-vn/lib/tools';
import './open-in.css';

const OpenIn: TOC<{
	Args: {
		file?: File | null;
		self?: string;
		tools?: Pick<Tool, 'id' | 'name' | 'icon'>[];
		query?: Record<string, string>;
	};
	Element: HTMLDivElement;
}> = <template>
	<CanonRows class="media-open" @framed={{true}} ...attributes>
		<CanonHeading @text="Mở bằng" />
		<AtlasOpenIn
			@file={{@file}}
			@self={{@self}}
			@tools={{@tools}}
			@query={{@query}}
		/>
	</CanonRows>
</template>;

export default OpenIn;

