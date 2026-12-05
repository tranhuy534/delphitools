import type { TOC } from '@ember/component/template-only';
import CanonGrid from 'hackvncanon/components/canon-grid';
import CanonHeading from 'hackvncanon/components/canon-heading';
import CanonTextArea from 'hackvncanon/components/canon-text-area';
import PasteClear from 'hack-vn/components/tools/text-tool/paste-clear';
import './text-tool.css';

interface SourceSignature {
	Args: {
		heading: string;
		text: string;
		label?: string;
		onChange: (text: string) => void;
	};
	Blocks: { default: [] };
}

const Source: TOC<SourceSignature> = <template>
	<CanonHeading @text={{@heading}} />
	<CanonTextArea
		class="tt-source"
		@value={{@text}}
		@placeholder="Nhập hoặc dán nội dung"
		@onChange={{@onChange}}
		aria-label={{if @label @label "Đầu vào"}}
	/>
	<CanonGrid>
		<PasteClear @text={{@text}} @onChange={{@onChange}} />
		{{yield}}
	</CanonGrid>
</template>;

export default Source;

