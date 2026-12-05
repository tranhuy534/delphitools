import { modifier } from 'ember-modifier';

interface UpdateHeadArgs {
	Positional: [
		seo: {
			title: string;
			description: string;
			canonical: string;
			ogImage: string;
		}
	];
	Named: {};
}

function escapeHtml(text: string): string {
	return text
		.replace(/&/g, '&')
		.replace(/</g, '<')
		.replace(/>/g, '>')
		.replace(/"/g, '"')
	    .replace(/'/g, "'");

}

export default modifier<Element, UpdateHeadArgs>((element, [seo]) => {
	if (!seo) return;

	const { title, description, canonical, ogImage } = seo;

	// Update document.title directly (no ember-page-title)
	document.title = escapeHtml(title);

	// Update or create meta tags
	const updateMeta = (name: string, content: string, isProperty = false) => {
		const selector = isProperty ? `meta[property="${name}"]` : `meta[name="${name}"]`;
		let meta = document.querySelector<HTMLMetaElement>(selector);
		if (!meta) {
			meta = document.createElement('meta');
			if (isProperty) {
				meta.setAttribute('property', name);
			} else {
				meta.setAttribute('name', name);
			}
			document.head.appendChild(meta);
		}
		meta.setAttribute('content', escapeHtml(content));
	};

	const updateLink = (rel: string, href: string) => {
		let link = document.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
		if (!link) {
			link = document.createElement('link');
			link.setAttribute('rel', rel);
			document.head.appendChild(link);
		}
		link.setAttribute('href', href);
	};

	// Update meta tags - og:title matches <title> exactly
	updateMeta('description', description);
	updateMeta('og:title', title, true);
	updateMeta('og:description', description, true);
	updateMeta('og:url', canonical, true);
	updateMeta('og:image', ogImage, true);
	updateMeta('og:image:alt', title, true);
	updateMeta('twitter:title', title);
	updateMeta('twitter:description', description);
	updateMeta('twitter:image', ogImage);
	updateMeta('twitter:image:alt', title);

	// Update canonical link
	updateLink('canonical', canonical);
});