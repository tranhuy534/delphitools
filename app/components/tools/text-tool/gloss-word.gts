import { modifier } from 'ember-modifier';
import type { TOC } from '@ember/component/template-only';
import CanonButton from 'hackvncanon/components/canon-button';
import CanonGrid from 'hackvncanon/components/canon-grid';
import CanonHeading from 'hackvncanon/components/canon-heading';
import CanonRow from 'hackvncanon/components/canon-row';
import CanonRows from 'hackvncanon/components/canon-rows';
import { IconSvg } from 'hack-vn/components/icon';
import type { Sound } from 'hack-vn/components/tools/text-tool/gloss-pieces';
import GlossLetter, {
	type LetterEdits,
} from 'hack-vn/components/tools/text-tool/gloss-letter';

export interface WordLetter {
	key: string;
	sound: Sound;
	alternatives: Sound[];
	edits: LetterEdits;
}

interface GlossWordSignature {
	Args: {
		latin: string;
		detail: string;
		letters: WordLetter[];
		alphabet: (Sound | null)[];
		onClose: () => void;
	};
	Blocks: { default: [] };
}

const CloseIcon = <template><IconSvg @name="x" /></template>;

const reveal = modifier((block: HTMLElement) => {
	block.scrollIntoView({ block: 'nearest' });
});

const GlossWord: TOC<GlossWordSignature> = <template>
	<CanonRows class="gl-word-block" @framed={{true}} {{reveal}}>
		<CanonHeading @text="Từ" />
		<CanonRow
			class="gl-word-row"
			@title={{@latin}}
			@detail={{@detail}}
			@form="flush"
		>
			<CanonButton
				@kind="cell"
				@icon={{CloseIcon}}
				@label="Đóng"
				@onClick={{@onClose}}
			/>
		</CanonRow>
		<CanonGrid class="gl-letters" @columns={{5}}>
			{{#each @letters key="key" as |letter|}}
				<GlossLetter
					@sound={{letter.sound}}
					@alternatives={{letter.alternatives}}
					@alphabet={{@alphabet}}
					@edits={{letter.edits}}
				/>
			{{/each}}
		</CanonGrid>
		{{yield}}
	</CanonRows>
</template>;

export default GlossWord;

