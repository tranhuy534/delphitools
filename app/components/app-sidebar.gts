import Component from '@glimmer/component';
import { cached, tracked } from '@glimmer/tracking';
import { fn } from '@ember/helper';
import { on } from '@ember/modifier';
import { service } from '@ember/service';
import { modifier } from 'ember-modifier';
import { LinkTo } from '@ember/routing';
import type RouterService from '@ember/routing/router-service';
import CanonButton from 'hackvncanon/components/canon-button';
import CanonDialog from 'hackvncanon/components/canon-dialog';
import CanonHeading from 'hackvncanon/components/canon-heading';
import CanonSidebar from 'hackvncanon/components/canon-sidebar';
import CanonSidebarRow from 'hackvncanon/components/canon-sidebar-row';
import { IconSvg } from 'hack-vn/components/icon';
import './app-sidebar.css';
import AboutHackvnBody from 'hack-vn/components/about-hackvn';
import BrandWordmark from 'hack-vn/components/brand-wordmark';
import { toolCategories, featuredTools } from 'hack-vn/lib/tools';
import type { Tool, ToolCategory } from 'hack-vn/lib/tools';
import { matchesQuery } from 'hack-vn/lib/tool-search';
import { PRIDE } from 'hack-vn/lib/build-flags';
import type SidebarService from 'hack-vn/services/sidebar';
import type MagazineService from 'hack-vn/services/magazine';
import { isPlainClick } from 'hack-vn/services/magazine';

const PAGES = [
	{ name: 'Trang chủ', icon: 'home', href: '/' },
	{ name: 'Substrata', icon: 'substrata', href: '/editor' },
	{ name: 'Errata', icon: 'errata', href: '/errata' },
	{ name: 'Quy trình', icon: 'workflow', href: '/workflows' },
	{ name: 'Thử nghiệm', icon: 'flask-conical', href: '/experiments' },
];

const SIDEBAR_CATEGORIES: ToolCategory[] = toolCategories.map((cat) => ({
	...cat,
	tools: cat.tools
		.filter((t) => !PAGES.some((page) => page.href === t.href))
		.sort(
			(a, b) =>
				Number(!!b.atlas) - Number(!!a.atlas) ||
				a.name.localeCompare(b.name),
		),
}));

interface NavRowSignature {
	Args: {
		name: string;
		icon?: string;
		href: string;
		external?: boolean;
		magazine?: string;
		description?: string;
		current?: boolean;
	};
	Element: HTMLElement;
}

class NavRow extends Component<NavRowSignature> {
	@service declare router: RouterService;
	@service declare magazine: MagazineService;

	get selected() {
		return (
			this.args.current ??
			this.router.currentURL?.split('?')[0] === this.args.href
		);
	}

	get detail() {
		return this.selected ? this.args.description : undefined;
	}

	go = (event: MouseEvent) => {
		if (this.args.magazine) {
			if (!isPlainClick(event)) return;
			event.preventDefault();
			this.magazine.open(this.args.magazine);
			return;
		}
		if (
			this.args.external ||
			event.button !== 0 ||
			event.metaKey ||
			event.ctrlKey ||
			event.shiftKey ||
			event.altKey
		)
			return;
		event.preventDefault();
		void this.router.transitionTo(this.args.href);
	};

	<template>
		{{#if @external}}
			<CanonSidebarRow
				@title={{@name}}
				@icon={{component IconSvg name=@icon}}
				@href={{@href}}
				target="_blank"
				rel="noopener noreferrer"
			/>
		{{else}}
			<CanonSidebarRow
				@title={{@name}}
				@icon={{if
					@icon
					(component IconSvg name=@icon)
				}}
				@href={{@href}}
				@selected={{this.selected}}
				@onClick={{this.go}}
				...attributes
			/>
			{{#if this.detail}}
				<p class="dt-nav-detail">{{this.detail}}</p>
			{{/if}}
		{{/if}}
	</template>
}

export default class AppSidebar extends Component {
	@service declare router: RouterService;
	@service declare sidebar: SidebarService;

	@tracked toolSearch = '';
	@tracked aboutOpen = false;

	openAbout = (event: MouseEvent) => {
		(event.currentTarget as HTMLElement).focus();
		this.aboutOpen = true;
	};

	closeAbout = () => {
		this.aboutOpen = false;
	};

	pride = PRIDE;
	pages = PAGES;
	get search() {
		return this.toolSearch;
	}

	get query() {
		return this.search.toLowerCase();
	}

	reveal = modifier((nav: HTMLElement, [id]: [string | undefined]) => {
		if (!id) return;
		const scroller = nav.querySelector<HTMLElement>(
			'.canon-sidebar-scroll',
		);
		const row = nav.querySelector<HTMLElement>(
			'.canon-sidebar-rows [aria-current="page"]',
		);
		if (!scroller || !row) return;
		const top = row.offsetTop - scroller.offsetTop;
		if (
			top < scroller.scrollTop ||
			top + row.offsetHeight >
				scroller.scrollTop + scroller.clientHeight
		)
			scroller.scrollTop = top - scroller.clientHeight / 3;
	});

	get featured(): Tool[] {
		return featuredTools.filter((t) => matchesQuery(t, this.query));
	}

	@cached
	get categories(): ToolCategory[] {
		return SIDEBAR_CATEGORIES.flatMap((cat) => {
			const tools = cat.tools.filter((t) =>
				matchesQuery(t, this.query),
			);
			return tools.length > 0 ? [{ ...cat, tools }] : [];
		});
	}

	get empty() {
		return (
			this.query.length > 0 &&
			this.featured.length === 0 &&
			this.categories.length === 0
		);
	}

	shortcut = navigator.platform.startsWith('Mac') ? '⌘K' : 'Ctrl K';

	onSearch = (event: Event) => {
		const value = (event.target as HTMLInputElement).value;
		this.toolSearch = value;
	};

	clearSearch = () => {
		this.toolSearch = '';
	};

	searchKey = modifier((input: HTMLInputElement) => {
		const keydown = (event: KeyboardEvent) => {
			if (
				event.defaultPrevented ||
				!(event.metaKey || event.ctrlKey) ||
				event.key.toLowerCase() !== 'k'
			)
				return;
			event.preventDefault();
			this.sidebar.setOpen(true);
			requestAnimationFrame(() => {
				input.focus();
				input.select();
			});
		};
		window.addEventListener('keydown', keydown);
		return () => window.removeEventListener('keydown', keydown);
	});

	<template>
		<CanonSidebar
			class="dt-sidebar"
			@compact={{true}}
			@collapsed={{false}}
			aria-label="Chính"
		>
			<:hero>
				<div class="dt-sidebar-hero">
						<LinkTo
							@route="index"
							class="dt-brand"
						>
							<BrandWordmark
								class="dt-brand-logo
									{{if
										this.pride
										'pride-ring'
									}}"
							/>
						</LinkTo>
					<div class="dt-search">
						<IconSvg @name="search" />
						<input
							type="search"
							class="dt-search-input"
							placeholder="Tìm công cụ..."
							aria-label="Tìm công cụ"
							value={{this.search}}
							{{on
								"input"
								this.onSearch
							}}
							{{this.searchKey}}
						/>
						{{#if this.search}}
							<button
								type="button"
								class="dt-search-clear"
								aria-label="Xóa tìm kiếm"
								{{on
									"click"
									this.clearSearch
								}}
							>
								<IconSvg
									@name="x"
								/>
							</button>
						{{else}}
							<kbd
								class="dt-search-key"
							>{{this.shortcut}}</kbd>
						{{/if}}
					</div>
				</div>
			</:hero>
			<:default>
					{{#unless this.query}}
						{{#each this.pages as |page|}}
							<NavRow
								@name={{page.name}}
								@icon={{page.icon}}
								@href={{page.href}}
							/>
						{{/each}}
					{{/unless}}

					{{#if this.empty}}
						<output
							class="dt-nav-empty"
							aria-live="polite"
						>Không tìm thấy công cụ</output>
					{{/if}}

					{{#if this.featured.length}}
						<CanonHeading
							@text="Công cụ nổi bật"
						/>
						{{#each
							this.featured
							as |tool|
						}}
							<NavRow
								@name={{tool.name}}
								@icon={{tool.icon}}
								@href={{tool.href}}
								@description={{tool.description}}
							/>
						{{/each}}
					{{/if}}

					{{#each this.categories as |category|}}
						<CanonHeading
							@text={{category.name}}
						/>
						{{#each
							category.tools
							as |tool|
						}}
							<NavRow
								@name={{tool.name}}
								@icon={{tool.icon}}
								@href={{tool.href}}
								@external={{if
									tool.magazine
									false
									tool.external
								}}
								@magazine={{if
									tool.magazine
									tool.id
								}}
								@description={{tool.description}}
							/>
						{{/each}}
					{{/each}}

					{{#unless this.query}}
						<CanonHeading
							@text="HACK.vn"
						/>
						<CanonSidebarRow
							@title="Giới thiệu"
							@icon={{component
								IconSvg
								name="info"
							}}
							{{on
								"click"
								this.openAbout
							}}
						/>
						<CanonDialog
							class="dt-about"
							@open={{this.aboutOpen}}
							@title="Giới thiệu HACK.vn"
							@onClose={{this.closeAbout}}
						>
							<:default>
								<AboutHackvnBody
								/>
							</:default>
							<:footer as |close|>
								<CanonButton
									@text="Đóng"
									@onClick={{fn
										close
										""
									}}
								/>
							</:footer>
			</CanonDialog>
			<NavRow
							@name="Chính sách bảo mật"
							@icon="shield-check"
							@href="/privacy"
						/>
<CanonSidebarRow
				@title="Mua tên miền này"
				@icon={{component IconSvg name="globe"}}
				style="color: var(--suite-ink) !important; opacity: 1 !important; font-weight: 600 !important;"
				{{on "click" this.sidebar.openDomainSale}}
			/>
					{{/unless}}
			</:default>
		</CanonSidebar>
	</template>
}














