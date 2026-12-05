import Component from '@glimmer/component';
import { tracked } from '@glimmer/tracking';
import { fn } from '@ember/helper';
import { on } from '@ember/modifier';
import { guidFor } from '@ember/object/internals';
import { eq } from 'ember-truth-helpers';
import { LinkTo } from '@ember/routing';
import CanonButton from 'hackvncanon/components/canon-button';
import CanonDialog from 'hackvncanon/components/canon-dialog';
import Icon from 'hack-vn/components/icon';
import BrandWordmark from 'hack-vn/components/brand-wordmark';
import './whats-new.css';

const PILL_TEXT = 'Hếllo... Chào mừng đến với HACK.vn!';

const EMBER_URL = '/';

const SLIDES = [0, 1, 2, 3];

export default class WhatsNew extends Component {
	@tracked slide = 0;
	@tracked isOpen = false;

	titleId = `${guidFor(this)}-title`;

	open = (event: Event) => {
		(event.currentTarget as HTMLElement).focus();
		this.isOpen = true;
	};

	get atStart() {
		return this.slide === 0;
	}

	get atEnd() {
		return this.slide === SLIDES.length - 1;
	}

	back = () => {
		this.slide = Math.max(0, this.slide - 1);
	};

	next = () => {
		this.slide = Math.min(SLIDES.length - 1, this.slide + 1);
	};

	closed = () => {
		this.isOpen = false;
		this.slide = 0;
	};

	<template>
		<button
			type="button"
			class="dt-hero-pill"
			{{on "click" this.open}}
		>
			<Icon @name="party-popper" />
			{{PILL_TEXT}}
		</button>
		<CanonDialog
			class="dt-wn"
			@open={{this.isOpen}}
			@onClose={{this.closed}}
			aria-labelledby={{this.titleId}}
		>
			<:default>
				<h2
					class="dt-sr-only"
					id={{this.titleId}}
				>HACK.vn 2.0</h2>
				<div class="dt-wn-slide">
					{{#if (eq this.slide 0)}}
						<BrandWordmark
							aria-hidden="true"
							class="dt-wn-art"
						/>
						<p>
							Sau nửa năm, xin chào
							mừng bạn đến với
							HACK.vn 2.0 — phiên
							bản được xây dựng lại
							từ đầu bằng
							<a
								href={{EMBER_URL}}
								class="dt-wn-link"
							>Ember 7</a>
							và Crayon CSS, hai
							nền tảng rất đáng thử
							nếu bạn cũng thích mày
							mò máy tính và dành
							nhiều thời gian trên
							mạng Internet.
						</p>
					{{else if (eq this.slide 1)}}
						<BrandWordmark
							aria-hidden="true"
							class="dt-wn-art"
						/>
						<p>
							Phiên bản 2.0 có nhiều
							cải tiến. Không bật mí
							hết ở đây, nhưng hãy
							thử danh mục Âm thanh
							và Video với những tính
							năng được mong đợi như
							công cụ
							<LinkTo
								@route="tools.tool"
								@model="auto-subtitle"
								class="dt-wn-link"
							>tạo phụ đề tự động</LinkTo>,
							<LinkTo
								@route="tools.tool"
								@model="video-trimmer"
								class="dt-wn-link"
							>cắt video</LinkTo>
							và — không ngờ — công
							<LinkTo
								@route="tools.tool"
								@model="screen-recorder"
								class="dt-wn-link"
							>cụ ghi màn hình</LinkTo>.
							Dùng thử ngay nhé!
						</p>
					{{else if (eq this.slide 2)}}
						<BrandWordmark
							aria-hidden="true"
							class="dt-wn-art"
						/>
						<p>
							Ngoài ra, HACK.vn
							đã có
							<LinkTo
								@route="workflows"
								class="dt-wn-link"
							>Quy trình</LinkTo>!
							Tính năng đang thử
							nghiệm này cho phép
							nối các công cụ thành
							chuỗi thao tác và
							chuyển tệp giữa chúng
							mà không cần tải lên.
							Tệp luôn nằm trên
							thiết bị của bạn,
							không qua đám mây.
						</p>
					{{else}}
						<BrandWordmark
							aria-hidden="true"
							class="dt-wn-art"
						/>
						<p>
							Còn nhiều điều thú vị
							khác, cứ thoải mái
							khám phá nhé. Hãy tải
							lại trang chủ để xem
							logo chữ HACK.vn.
							Bên dưới là ô tìm
							kiếm đa năng — thử
							nhập mã màu xem điều
							gì xảy ra nhé!
						</p>
					{{/if}}
				</div>
				<div class="dt-wn-dots" aria-hidden="true">
					{{#each SLIDES as |index|}}
						<span
							class="dt-wn-dot
								{{if
									(eq
										index
										this.slide
									)
									'is-active'
								}}"
						></span>
					{{/each}}
				</div>
			</:default>
			<:footer as |close|>
				<CanonButton
					class="dt-wn-btn is-ghost"
					@text="Quay lại"
					@disabled={{this.atStart}}
					@onClick={{this.back}}
				/>
				{{#if this.atEnd}}
					<CanonButton
						class="dt-wn-btn is-primary"
						@kind="primary"
						@text="Bắt đầu"
						@onClick={{fn close ""}}
					/>
				{{else}}
					<CanonButton
						class="dt-wn-btn is-primary"
						@kind="primary"
						@text="Tiếp theo"
						@onClick={{this.next}}
					/>
				{{/if}}
			</:footer>
		</CanonDialog>
	</template>
}

