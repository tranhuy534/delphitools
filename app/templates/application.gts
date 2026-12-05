import { on } from '@ember/modifier';
import Component from '@glimmer/component';
import { service } from '@ember/service';
import type RouterService from '@ember/routing/router-service';
import type FlowService from 'hack-vn/services/flow';
import type SidebarService from 'hack-vn/services/sidebar';
import type ThemeService from 'hack-vn/services/theme';
import CanonButton from 'hackvncanon/components/canon-button';
import CanonDialog from 'hackvncanon/components/canon-dialog';
import CanonToast from 'hackvncanon/components/canon-toast';
import AppSidebar from 'hack-vn/components/app-sidebar';
import AppTab from 'hack-vn/components/app-tab';
import ColourNotationSelector from 'hack-vn/components/colour-notation-selector';
import FlowState from 'hack-vn/components/flow-state';
import MagazineOverlay from 'hack-vn/components/magazine/overlay';
import { IconSvg } from 'hack-vn/components/icon';
import updateHead from 'hack-vn/modifiers/update-head';
import {
	getToolById,
	getCategoryByToolId,
} from 'hack-vn/lib/tools';

const PAGES: Record<string, { title: string; icon: string; description?: string }> = {
	index: { 
		title: 'Trang chủ', 
		icon: 'home',
		description: 'Hơn 80 công cụ xử lý ảnh, video, PDF, âm thanh và lập trình miễn phí, bảo mật 100% không tải tệp lên máy chủ.'
	},
	workflows: { 
		title: 'Quy trình', 
		icon: 'workflow',
		description: 'Kết hợp nhiều công cụ thành quy trình tự động hóa.'
	},
	experiments: { 
		title: 'Thử nghiệm', 
		icon: 'flask-conical',
		description: 'Các bản thử công cụ chưa hoàn thiện.'
	},
	editor: {
		title: 'Substrata',
		icon: 'substrata',
		description: 'Chỉnh sửa, sắp xếp và chú thích ảnh trong trình duyệt.'
	},
	errata: {
		title: 'Errata',
		icon: 'errata',
		description: 'Chỉnh sửa PDF trực tiếp trong trình duyệt.'
	},
	privacy: {
		title: 'Quyền riêng tư',
		icon: 'shield-check',
		description: 'Chính sách quyền riêng tư của HACK.vn.'
	},
};

const ORIGIN = 'https://hack.vn';

export default class ApplicationTemplate extends Component {
	@service declare router: RouterService;
	@service declare flow: FlowService;
	@service declare sidebar: SidebarService;
	@service declare theme: ThemeService;

	get isBare() {
		const routeName = this.router.currentRouteName ?? '';
		const bareRoutes = [
			'editor',
			'errata',
			'workflow',
			'not-found',
			'privacy',
		];

		// Known bare routes
		if (bareRoutes.includes(routeName)) {
			return true;
		}

		// Fallback: if route fell through to not-found but URL looks like a tool page
		// (e.g., /tools/<slug>/ with trailing slash that router may not match in dev),
		// don't treat it as bare so the tab still shows.
		if (routeName === 'not-found') {
			const currentUrl = this.router.currentURL ?? '';
			if (currentUrl.startsWith('/tools/') && currentUrl.length > '/tools/'.length) {
				return false;
			}
		}

		return false;
	}

	get toolId(): string | undefined {
		// First, try the normal route-based approach
		if (this.router.currentRouteName === 'tools.tool') {
			const routeToolId = this.router.currentRoute?.params?.['tool_id'] as
				string | undefined;
			if (routeToolId) return routeToolId;
		}

		// Fallback: extract tool ID from URL path (e.g., /tools/pdf-to-images/)
		// Works when trailing slash causes route mismatch in dev mode
		const currentUrl = this.router.currentURL ?? '';
		const match = currentUrl.match(/^\/tools\/([^/]+)\/?$/);
		if (match) return match[1];

		return undefined;
	}

	get page(): { title: string; icon: string; description?: string } {
		const route = this.router.currentRouteName ?? '';
		const tool = this.toolId ? getToolById(this.toolId) : undefined;
		if (tool)
			return {
				title: tool.name,
				icon: tool.icon,
				description: tool.description,
			};
		return (
			PAGES[route] ?? {
				title: 'HACK.vn',
				icon: 'layout-grid',
			}
		);
	}

	get showsNotation() {
		const id = this.toolId;
		return (
			!!id &&
			getCategoryByToolId(id)?.name === 'Màu sắc' &&
			id !== 'colour-converter'
		);
	}

	get seo() {
		const route = this.router.currentRouteName ?? '';
		const tool = this.toolId ? getToolById(this.toolId) : undefined;
		
		if (tool) {
			const toolUrl = `/tools/${tool.id}`;
			return {
				title: `${tool.name} miễn phí trực tuyến - HACK.vn`,
				description: tool.description,
				canonical: `${ORIGIN}${toolUrl}`,
				ogImage: `${ORIGIN}${toolUrl}/og.png`,
			};
		}
		
		const page = PAGES[route];
		if (page) {
			const url = route === 'index' ? '/' : `/${route}`;
			if (route === 'index') {
				return {
					title: 'HACK.vn — Bộ công cụ trực tuyến miễn phí, xử lý ngay trên trình duyệt',
					description: page.description ?? 'Hơn 80 công cụ xử lý ảnh, video, PDF, âm thanh và lập trình miễn phí, bảo mật 100% không tải tệp lên máy chủ.',
					canonical: `${ORIGIN}${url}`,
					ogImage: `${ORIGIN}${url}/og.png`,
				};
			}
			return {
				title: `${page.title} - HACK.vn`,
				description: page.description ?? 'Hơn 80 công cụ xử lý ảnh, video, PDF, âm thanh và lập trình miễn phí, bảo mật 100% không tải tệp lên máy chủ.',
				canonical: `${ORIGIN}${url}`,
				ogImage: `${ORIGIN}${url}/og.png`,
			};
		}
		
		// Default fallback
		return {
			title: 'HACK.vn — Bộ công cụ trực tuyến miễn phí, xử lý ngay trên trình duyệt',
			description: 'Hơn 80 công cụ xử lý ảnh, video, PDF, âm thanh và lập trình miễn phí, bảo mật 100% không tải tệp lên máy chủ.',
			canonical: 'https://hack.vn/',
			ogImage: 'https://hack.vn/og.png',
		};
	}

	<template>
		<div {{updateHead this.seo}}></div>

		{{#if this.isBare}}
			{{outlet}}
		{{else}}
			<a href="#main-content" class="dt-skip">Bỏ qua đến nội dung chính</a>

			<div
				class="dt-frame
					{{if this.sidebar.open 'is-open'}}"
			>
				<div
					id="dt-drawer"
					class="dt-drawer"
					inert={{if
						this.sidebar.open
						false
						true
					}}
				>
					<AppSidebar />
				</div>
				<div class="dt-sheet">
					
					<AppTab
						@title={{this.page.title}}
						@icon={{this.page.icon}}
					/>
					<header class="dt-bar">
						
						<span class="dt-bar-heading">
							<span
								class="dt-bar-title"
							>{{this.page.title}}</span>
							{{#if
								this.page.description
							}}
								<span
									class="dt-bar-detail"
								>{{this.page.description}}</span>
							{{/if}}
						</span>
						{{#if this.showsNotation}}
							<ColourNotationSelector
							/>
						{{/if}}
						<CanonButton
							class="dt-bar-pref"
							@kind="cell"
							@label="Đổi phông chữ"
							@icon={{component
								IconSvg
								name="type"
							}}
							@onClick={{this.theme.toggleFont}}
						/>
						<CanonButton
							class="dt-bar-pref"
							@kind="cell"
							@label="Đổi giao diện sáng/tối"
							@icon={{component
								IconSvg
								name=(if
									this.theme.dark
									"sun"
									"moon"
								)
							}}
							@onClick={{this.theme.toggle}}
						/>
					</header>
					<FlowState />
					<main
						id="main-content"
						tabindex="-1"
						class="dt-main
							{{if
								this.flow.finale
								'is-behind'
							}}"
						inert={{if
							this.flow.finale
							true
						}}
						{{this.flow.main}}
					>
						{{outlet}}
					</main>
					<CanonToast /><CanonDialog class="dt-domain-sale" @open={{this.sidebar.domainSaleOpen}} @title="Chuyển nhượng tên miền công nghệ: Hack.vn" @onClose={{this.sidebar.closeDomainSale}}><:default><div class="dt-domain-sale-body"><p class="dt-domain-sale-description">Tên miền quốc gia .vn 4 ký tự cực ngắn, trực diện dễ nhớ và giá trị thương hiệu cao — phù hợp tuyệt đối để xây dựng cổng công cụ công nghệ, bảo mật, AI hoặc nền tảng phần mềm. Khi mua tên miền sẽ được tặng kèm toàn bộ mã nguồn (full source code) hiện tại</p><div class="dt-domain-sale-contact"><div class="dt-domain-sale-contact-item"><span class="dt-domain-sale-contact-label">Chủ sở hữu:</span><div class="dt-domain-sale-contact-value"><span>Trần Hữu Huy</span><button type="button" class="dt-domain-sale-copy-btn" aria-label="Sao chép tên chủ sở hữu" {{on "click" (fn this.sidebar.copyToClipboard "Trần Hữu Huy")}}><IconSvg @name="copy" /></button></div></div><div class="dt-domain-sale-contact-item"><span class="dt-domain-sale-contact-label">Email:</span><div class="dt-domain-sale-contact-value"><span>Toiquantri@gmail.com</span><button type="button" class="dt-domain-sale-copy-btn" aria-label="Sao chép email" {{on "click" (fn this.sidebar.copyToClipboard "Toiquantri@gmail.com")}}><IconSvg @name="copy" /></button></div></div></div><div class="dt-domain-sale-actions"><a href="mailto:Toiquantri@gmail.com?subject=Mua%20t%C3%AAn%20mi%E1%BB%81n%20Hack.vn&body=Ch%C3%A0o%20Tr%E1%BA%A7n%20H%E1%BB%AFu%20Huy%2C%0A%0AT%C3%B4i%20mu%E1%BB%91n%20li%C3%AAn%20h%E1%BB%87%20v%E1%BB%81%20vi%E1%BB%87c%20mua%20t%C3%AAn%20mi%E1%BB%85n%20Hack.vn.%20Vui%20l%C3%B2ng%20cho%20t%C3%B4i%20bi%E1%BA%BFt%20th%C3%AEm%20chi%20ti%E1%BA%BFt.%0A%0ATr%C3%A2n%20tr%E1%BB%8Dng%2C" class="dt-domain-sale-btn dt-domain-sale-btn-primary"><IconSvg @name="mail" />Gửi Email</a><CanonButton @text="Đóng" @onClick={{this.sidebar.closeDomainSale}} class="dt-domain-sale-btn" /></div></div></:default></CanonDialog>
				</div>
			</div>
		{{/if}}
		<MagazineOverlay />
	</template>
}


