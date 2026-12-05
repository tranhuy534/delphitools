import type { TOC } from '@ember/component/template-only';
import './brand-wordmark.css';

const BrandWordmark: TOC<{
	Element: HTMLSpanElement;
	Args: { label?: string };
}> = <template>
	<span
		class="dt-brand-wordmark"
		role="img"
		aria-label={{if @label @label "HACK.vn"}}
		...attributes
	>
		<svg
			viewBox="0 0 260 65"
			preserveAspectRatio="xMidYMid meet"
			aria-hidden="true"
			focusable="false"
		>
			<text
				x="50%"
				y="52%"
				dominant-baseline="middle"
				text-anchor="middle"
				font-weight="900"
				font-size="52"
				fill="currentColor"
			>HACK.vn</text>
		</svg>
	</span>
</template>;

export default BrandWordmark;
