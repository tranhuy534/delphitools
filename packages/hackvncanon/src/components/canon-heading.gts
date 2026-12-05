import type { TOC } from '@ember/component/template-only';
import '../styles/tokens.css';
import './canon-heading.css';

export interface CanonHeadingSignature {
	Args: { text: string };
	Element: HTMLHeadingElement;
}

const CanonHeading: TOC<CanonHeadingSignature> = <template>
	<h2 class="canon-heading" ...attributes>{{@text}}</h2>
</template>;

export default CanonHeading;
