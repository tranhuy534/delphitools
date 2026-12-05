import type { TOC } from '@ember/component/template-only';
import { fn } from '@ember/helper';
import CanonButton from 'hackvncanon/components/canon-button';
import CanonRow from 'hackvncanon/components/canon-row';
import CanonSlider from 'hackvncanon/components/canon-slider';
import CanonTooltip from 'hackvncanon/components/canon-tooltip';
import { IconSvg } from 'hack-vn/components/icon';

const Info = <template><IconSvg @name="info" /></template>;

export const Tip: TOC<{ Args: { label: string; text: string } }> = <template>
	<CanonTooltip @text={{@text}} as |tip|>
		<CanonButton
			{{tip.trigger}}
			class="trace-info"
			@kind="cell"
			@icon={{Info}}
			@label={{@label}}
		/>
	</CanonTooltip>
</template>;

export interface SliderSpec {
	key: string;
	title: string;
	tip: string;
	min: number;
	max: number;
	step: number;
	readout: (value: number) => string;
}

export const SliderRow: TOC<{
	Args: {
		spec: SliderSpec;
		value: number;
		onChange: (key: string, value: number) => void;
	};
}> = <template>
	<CanonRow
		class="trace-row trace-{{@spec.key}}"
		@title={{@spec.title}}
		@form="flush"
		as |titleId|
	>
		<Tip @label={{@spec.title}} @text={{@spec.tip}} />
		<CanonSlider
			@value={{@value}}
			@min={{@spec.min}}
			@max={{@spec.max}}
			@step={{@spec.step}}
			@readout={{@spec.readout}}
			@labelledBy={{titleId}}
			@onChange={{fn @onChange @spec.key}}
		/>
	</CanonRow>
</template>;

export const TitleRow: TOC<{
	Args: { title: string; tip: string };
	Element: HTMLDivElement;
}> = <template>
	<CanonRow
		class="trace-row trace-title"
		@title={{@title}}
		@form="flush"
		...attributes
	>
		<Tip @label={{@title}} @text={{@tip}} />
	</CanonRow>
</template>;

