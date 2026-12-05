import Component from '@glimmer/component';
import { service } from '@ember/service';
import type RouterService from '@ember/routing/router-service';
import { tracked } from '@glimmer/tracking';

interface SeoData {
	title: string;
	description: string;
	canonical: string;
	ogImage: string;
}

const ORIGIN = 'https://hack.vn';
const DEFAULT_SEO: SeoData = {
	title: 'HACK.vn — Bộ công cụ tiện ích trực tuyến miễn phí, xử lý ngay trên trình duyệt',
	description: 'Hơn 80 công cụ xử lý ảnh, video, PDF, âm thanh và lập trình miễn phí, bảo mật 100% không tải tệp lên máy chủ.',
	canonical: 'https://hack.vn/',
	ogImage: 'https://hack.vn/og.png',
};

export default class SeoHead extends Component {
	@service declare router: RouterService;

	@tracked seo: SeoData = DEFAULT_SEO;

	get currentRouteName(): string {
		return this.router.currentRouteName ?? '';
	}

	get toolId(): string | undefined {
		if (this.currentRouteName !== 'tools.tool') return undefined;
		return this.router.currentRoute?.params?.['tool_id'] as string | undefined;
	}

	// This component will be used in application template to inject SEO tags
	// The actual meta tag injection is handled by the route's setupController
	// and the {{page-title}} helper for title. For meta tags, we use a head modifier.
}