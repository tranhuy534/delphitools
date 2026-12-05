import type { TOC } from '@ember/component/template-only';
import CanonHeading from 'hackvncanon/components/canon-heading';
import CanonRows from 'hackvncanon/components/canon-rows';
import CanonTiles from 'hackvncanon/components/canon-tiles';
import type { Section } from 'hack-vn/lib/mediainfo';

const Sections: TOC<{
	Args: { sections: Section[] };
	Element: HTMLDivElement;
}> = <template>
	{{#if @sections.length}}
		<CanonRows
			class="media-sections"
			@framed={{true}}
			...attributes
		>
			{{#each @sections as |section|}}
				<CanonHeading @text={{section.title}} />
				<CanonTiles @items={{section.rows}} />
			{{/each}}
		</CanonRows>
	{{/if}}
</template>;

export default Sections;

