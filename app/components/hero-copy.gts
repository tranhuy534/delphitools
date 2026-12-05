import Component from '@glimmer/component';
import { tracked } from '@glimmer/tracking';
import { on } from '@ember/modifier';
import { service } from '@ember/service';
import { fn } from '@ember/helper';
import { htmlSafe } from '@ember/template';
import { BUILT_WITH } from 'hack-vn/components/about-hackvn';
import Icon, { IconSvg } from 'hack-vn/components/icon';
import { isHalloween } from 'hack-vn/lib/hero-art';
import type SidebarService from 'hack-vn/services/sidebar';
import CanonDialog from 'hackvncanon/components/canon-dialog';
import CanonButton from 'hackvncanon/components/canon-button';
import './hero-copy.css';

const XEMTUOI_ICON = htmlSafe(
	'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="currentColor"><g transform="rotate(0 50 50)"><path d="M37.6 7.4L36.2 3L63.8 3L62.4 7.4Z"/><path d="M39.5 14.2L38.2 9.7L61.8 9.7L60.5 14.2Z"/><path d="M41.5 20.9L40.1 16.4L59.9 16.4L58.5 20.9Z"/></g><g transform="rotate(45 50 50)"><path d="M37.6 7.4L36.2 3L63.8 3L62.4 7.4Z"/><path d="M39.5 14.2L38.2 9.7L61.8 9.7L60.5 14.2Z"/><path d="M41.5 20.9L40.1 16.4L48.3 16.4L48.3 20.9Z"/><path d="M51.7 20.9L51.7 16.4L59.9 16.4L58.5 20.9Z"/></g><g transform="rotate(90 50 50)"><path d="M37.6 7.4L36.2 3L48.3 3L48.3 7.4Z"/><path d="M51.7 7.4L51.7 3L63.8 3L62.4 7.4Z"/><path d="M39.5 14.2L38.2 9.7L61.8 9.7L60.5 14.2Z"/><path d="M41.5 20.9L40.1 16.4L48.3 16.4L48.3 20.9Z"/><path d="M51.7 20.9L51.7 16.4L59.9 16.4L58.5 20.9Z"/></g><g transform="rotate(135 50 50)"><path d="M37.6 7.4L36.2 3L63.8 3L62.4 7.4Z"/><path d="M39.5 14.2L38.2 9.7L48.3 9.7L48.3 14.2Z"/><path d="M51.7 14.2L51.7 9.7L61.8 9.7L60.5 14.2Z"/><path d="M41.5 20.9L40.1 16.4L48.3 16.4L48.3 20.9Z"/><path d="M51.7 20.9L51.7 16.4L59.9 16.4L58.5 20.9Z"/></g><g transform="rotate(180 50 50)"><path d="M37.6 7.4L36.2 3L48.3 3L48.3 7.4Z"/><path d="M51.7 7.4L51.7 3L63.8 3L62.4 7.4Z"/><path d="M39.5 14.2L38.2 9.7L48.3 9.7L48.3 14.2Z"/><path d="M51.7 14.2L51.7 9.7L61.8 9.7L60.5 14.2Z"/><path d="M41.5 20.9L40.1 16.4L48.3 16.4L48.3 20.9Z"/><path d="M51.7 20.9L51.7 16.4L59.9 16.4L58.5 20.9Z"/></g><g transform="rotate(225 50 50)"><path d="M37.6 7.4L36.2 3L48.3 3L48.3 7.4Z"/><path d="M51.7 7.4L51.7 3L63.8 3L62.4 7.4Z"/><path d="M39.5 14.2L38.2 9.7L48.3 9.7L48.3 14.2Z"/><path d="M51.7 14.2L51.7 9.7L61.8 9.7L60.5 14.2Z"/><path d="M41.5 20.9L40.1 16.4L59.9 16.4L58.5 20.9Z"/></g><g transform="rotate(270 50 50)"><path d="M37.6 7.4L36.2 3L63.8 3L62.4 7.4Z"/><path d="M39.5 14.2L38.2 9.7L48.3 9.7L48.3 14.2Z"/><path d="M51.7 14.2L51.7 9.7L61.8 9.7L60.5 14.2Z"/><path d="M41.5 20.9L40.1 16.4L59.9 16.4L58.5 20.9Z"/></g><g transform="rotate(315 50 50)"><path d="M37.6 7.4L36.2 3L48.3 3L48.3 7.4Z"/><path d="M51.7 7.4L51.7 3L63.8 3L62.4 7.4Z"/><path d="M39.5 14.2L38.2 9.7L61.8 9.7L60.5 14.2Z"/><path d="M41.5 20.9L40.1 16.4L59.9 16.4L58.5 20.9Z"/></g></svg>',
);
const BOI_ICON = htmlSafe(
	'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><mask id="yin-yang-mask"><circle cx="50" cy="50" r="47" fill="white"/><circle cx="50" cy="50" r="41" fill="black"/><path d="M50 6a22 22 0 0 1 0 44 22 22 0 0 0 0 44 44 44 0 0 1 0-88z" fill="white"/><circle cx="50" cy="28" r="8" fill="black"/><circle cx="50" cy="72" r="8" fill="white"/></mask></defs><rect width="100" height="100" fill="currentColor" mask="url(#yin-yang-mask)"/></svg>',
);

const HACK_ICON = htmlSafe(
	'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><mask id="hack-logo-mask"><rect x="5" y="5" width="56" height="56" fill="white"/><rect x="2" y="2" width="56" height="56" fill="black"/><rect x="3.5" y="3.5" width="53" height="53" fill="none" stroke="white" stroke-width="3"/><path d="M12 10h12v14h16V10h12v44H40V36H24v18H12V10z" fill="white" opacity="0.65"/><path d="M10 8h12v14h16V8h12v44H38V34H22v18H10V8z" fill="black" stroke="black" stroke-width="3"/><path d="M10 8h12v14h16V8h12v44H38V34H22v18H10V8z" fill="white"/></mask></defs><rect width="64" height="64" fill="currentColor" mask="url(#hack-logo-mask)"/></svg>',
);

const DONGCO_ICON = htmlSafe(
	'<i class="dt-hero-boi"></i>',
);

const STACK = [
	{ name: 'Xemtuoi.vn', url: '/', icon: XEMTUOI_ICON, wide: false },
	{
		name: 'Boi.vn',
		url: '/',
		icon: BOI_ICON,
		wide: true,
	},
	{
		name: "HACK.vn [rao bán]",
		url: '/',
		icon: HACK_ICON,
		wide: false,
	},
	{
		name: 'Dongco.vn [rao bán]',
		url: '/',
		icon: DONGCO_ICON,
		wide: false,
	},
];

export default class HeroCopy extends Component {
	@service declare sidebar: SidebarService;

	@tracked flipped = false;
	halloween = isHalloween();

	toggle = () => {
		this.flipped = !this.flipped;
	};

	/** Open domain sale dialog without triggering flip card */
	openDomainSale = (event: MouseEvent) => {
		event.stopPropagation();
		this.sidebar.openDomainSale(event);
	};

	get frontInert() {
		return this.flipped ? true : undefined;
	}

	get backInert() {
		return this.flipped ? undefined : true;
	}

	<template>
		<CanonDialog
			class="dt-domain-sale"
			@open={{this.sidebar.domainSaleOpen}}
			@title="Chuyển nhượng tên miền công nghệ: Hack.vn"
			@onClose={{this.sidebar.closeDomainSale}}
		>
			<:default>
				<div class="dt-domain-sale-body">
					<p class="dt-domain-sale-description">
						Tên miền quốc gia .vn 4 ký tự cực ngắn, trực diện dễ nhớ và giá trị thương hiệu cao — phù hợp tuyệt đối để xây dựng cổng công cụ công nghệ, bảo mật, AI hoặc nền tảng phần mềm. Khi mua tên miền sẽ được tặng kèm toàn bộ mã nguồn (full source code) hiện tại
					</p>
					<div class="dt-domain-sale-contact">
						<div class="dt-domain-sale-contact-item">
							<span class="dt-domain-sale-contact-label">Chủ sở hữu:</span>
							<div class="dt-domain-sale-contact-value">
								<span>Trần Hữu Huy</span>
								<button
									type="button"
									class="dt-domain-sale-copy-btn"
									aria-label="Sao chép tên chủ sở hữu"
									{{on "click" (fn this.sidebar.copyToClipboard "Trần Hữu Huy")}}
								>
									<IconSvg @name="copy" />
								</button>
							</div>
						</div>
						<div class="dt-domain-sale-contact-item">
							<span class="dt-domain-sale-contact-label">Email:</span>
							<div class="dt-domain-sale-contact-value">
								<span>Toiquantri@gmail.com</span>
								<button
									type="button"
									class="dt-domain-sale-copy-btn"
									aria-label="Sao chép email"
									{{on "click" (fn this.sidebar.copyToClipboard "Toiquantri@gmail.com")}}
								>
									<IconSvg @name="copy" />
								</button>
							</div>
						</div>
					</div>
					<div class="dt-domain-sale-actions">
						<a
							href="mailto:Toiquantri@gmail.com?subject=Mua%20t%C3%AAn%20mi%E1%BB%81n%20Hack.vn&body=Ch%C3%A0o%20Tr%E1%BA%A7n%20H%E1%BB%AFu%20Huy%2C%0A%0AT%C3%B4i%20mu%E1%BB%91n%20li%C3%AAn%20h%E1%BB%87%20v%E1%BB%87c%20mua%20t%C3%AAn%20mi%E1%BB%85n%20Hack.vn.%20Vui%20l%C3%B2ng%20cho%20t%C3%B4i%20bi%E1%BA%BFt%20th%C3%AEm%20chi%20ti%E1%BA%BFt.%0A%0ATr%C3%A2n%20tr%E1%BB%8Dng%2C"
							class="dt-domain-sale-btn dt-domain-sale-btn-primary"
						>
							<IconSvg @name="mail" />
							Gửi Email
						</a>
						<CanonButton
							@text="Đóng"
							@onClick={{this.sidebar.closeDomainSale}}
							class="dt-domain-sale-btn"
						/>
					</div>
				</div>
			</:default>
		</CanonDialog>

		<div class="dt-hero-flip {{if this.flipped 'is-flipped'}}">
			<div class="dt-hero-flip-inner">
				<div
					class="dt-hero-flip-face is-front"
					inert={{this.frontInert}}
				>
					<button
						type="button"
						class="dt-hero-flip-cover"
						aria-label="Được xây dựng bằng"
						{{on "click" this.toggle}}
					></button>
					<div class="dt-hero-flip-content">
						<p class="dt-hero-lead">
							{{#if this.halloween}}
								Bộ công cụ kỳ quái, đáng sợ và đầy rùng rợn.
							{{else}}
								Công cụ không mất phí, không đăng nhập, không thu thập dữ liệu.
							{{/if}}
						</p>
						<p class="dt-hero-ctas">
							<button
								type="button"
								class="dt-hero-elsewhere"
								{{on "click" this.openDomainSale}}
							>Tên miền công nghệ này phù hợp ý tưởng của bạn!<Icon
									@name="globe"
								/></button>
						</p>
						{{#if this.halloween}}
							<p>
								Mặt trời có thể không còn chiếu sáng. Tất cả đều thuộc về tôi.
								<br />
								Bạn cũng sẽ sớm gia nhập. Giấy phép 2817-BSD không dành cho ai.
								<br />
								Web thủ công muôn năm
							</p>
						{{else}}
							<p>
							     Thời đại
								 <a
									href="/"
									>tác nhân số</a
								 >,
								mọi công nghệ đều được dựng nhanh chóng, tất cả đều đại trà khó nhận biết.
								<br />
								Nhưng tên miền đẹp là duy nhất mọi người có thể nhớ tới bạn!
							</p>
						{{/if}}
					</div>
				</div>
				<div
					class="dt-hero-flip-face is-back"
					inert={{this.backInert}}
				>
					<button
						type="button"
						class="dt-hero-flip-cover"
						aria-label="Trở lại"
						{{on "click" this.toggle}}
					></button>
					<div class="dt-hero-flip-content">
						<p class="dt-hero-flip-hint">Thương hiệu sắp ra mắt và rao bán</p>
						<div class="dt-hero-tiles">
							{{#each STACK as |lib|}}
								{{#if lib.url}}
									<a
										href="/"
										class="dt-hero-tile"
									>
										<span
											class="dt-icon {{if lib.wide 'is-wide'}}"
											aria-hidden="true"
											>{{lib.icon}}</span
										>
										{{lib.name}}
									</a>
								{{else}}
									<span class="dt-hero-tile">
										<span
											class="dt-icon"
											aria-hidden="true"
											>{{lib.icon}}</span
										>
										{{lib.name}}
									</span>
								{{/if}}
							{{/each}}
						</div>
						<p class="dt-hero-flip-more">
							Và còn
							<a
								href="/"
								>rất nhiều tên miền thương hiệu ấn tượng khác nữa</a
							>.
						</p>
					</div>
				</div>
			</div>
		</div>
	</template>
}
