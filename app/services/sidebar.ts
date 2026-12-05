import Service, { service } from '@ember/service';
import type Owner from '@ember/owner';
import type RouterService from '@ember/routing/router-service';
import { tracked } from '@glimmer/tracking';
import type BreakpointService from 'hack-vn/services/breakpoint';

const COOKIE = 'sidebar_state';
const COOKIE_MAX_AGE = 60 * 60 * 24 * 7;
const SHORTCUT = 'b';

export default class SidebarService extends Service {
	@service declare router: RouterService;
	@service declare breakpoint: BreakpointService;

	/** The drawer on a wide window; a phone shows the opposite. */
	@tracked wideOpen = true;
	@tracked appUrl = '/';

	/** Domain sale dialog state */
	@tracked domainSaleOpen = false;

	constructor(owner: Owner) {
		super(owner);
		if (typeof window === 'undefined') return;

		// match cookie boundary
		const stored = new RegExp(
			`(?:^|;\\s*)${COOKIE}=(true|false)`,
		).exec(document.cookie);
		this.wideOpen = stored?.[1] !== 'false';

		// the first transition can finish before this service exists
		const { pathname, search } = window.location;
		this.appUrl = pathname + search;

		window.addEventListener('keydown', this.#onKeydown);
		this.router.on('routeDidChange', this.#onRouteChange);
	}

	willDestroy() {
		super.willDestroy();
		window.removeEventListener('keydown', this.#onKeydown);
		this.router.off('routeDidChange', this.#onRouteChange);
	}

	get open() {
		return this.breakpoint.current === 'mobile'
			? !this.wideOpen
			: this.wideOpen;
	}

	toggle = () => {
		this.setOpen(!this.open);
	};

	setOpen = (open: boolean) => {
		this.wideOpen =
			this.breakpoint.current === 'mobile' ? !open : open;
		document.cookie = `${COOKIE}=${this.wideOpen}; path=/; max-age=${COOKIE_MAX_AGE}`;
	};

	/** Open the domain sale dialog */
	openDomainSale = (event?: MouseEvent) => {
		event?.currentTarget?.focus?.();
		this.domainSaleOpen = true;
	};

	/** Close the domain sale dialog */
	closeDomainSale = () => {
		this.domainSaleOpen = false;
	};

	/** Copy text to clipboard */
	copyToClipboard = (text: string) => {
		navigator.clipboard.writeText(text);
	};

	#onRouteChange = () => {
		const route = this.router.currentRouteName ?? '';
		if (route !== 'not-found')
			this.appUrl = this.router.currentURL ?? '/';
		if (this.open && this.breakpoint.current === 'mobile')
			this.setOpen(false);
	};

	#onKeydown = (e: KeyboardEvent) => {
		if (e.key === SHORTCUT && (e.metaKey || e.ctrlKey)) {
			e.preventDefault();
			this.toggle();
		}
	};
}

declare module '@ember/service' {
	interface Registry {
		sidebar: SidebarService;
	}
}
