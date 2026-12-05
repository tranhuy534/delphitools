import Component from '@glimmer/component';
import { tracked } from '@glimmer/tracking';
import { on } from '@ember/modifier';
import { htmlSafe } from '@ember/template';
import { concat, hash } from '@ember/helper';
import { and } from 'ember-truth-helpers';
import type { TOC } from '@ember/component/template-only';
import './sticker-wall.css';

interface Sticker {
	file: string;
	label: string;
	rot: number;
	width: string;
	align: 'flex-start' | 'center' | 'flex-end';
}

const WALL_STICKERS: Sticker[] = [
	{
		file: 'chant',
		label: 'Không đăng nhập, không thu phí, các công cụ này miễn phí mãi mãi',
		rot: 4,
		width: 'clamp(180px, 35vw, 240px)',
		align: 'center',
	},
	{
		file: 'trans',
		label: "Tôi đã chuyển đổi giới tính các tệp của mình tại hack.vn",
		rot: -7,
		width: 'clamp(100px, 20vw, 140px)',
		align: 'flex-start',
	},
	{
		file: 'marker',
		label: 'HACK.vn, bản phác thảo',
		rot: 6,
		width: 'clamp(140px, 28vw, 180px)',
		align: 'flex-end',
	},
	{
		file: 'policy',
		label: 'chính sách bảo mật: không thu thập dữ liệu',
		rot: -4,
		width: 'clamp(160px, 32vw, 220px)',
		align: 'flex-start',
	},
	{
		file: 'saas-h8r',
		label: 'chứng nhận ghét SaaS',
		rot: 5,
		width: 'clamp(140px, 28vw, 180px)',
		align: 'flex-end',
	},
];

const LOUSY_STICKER = {
	rot: -2.5,
	width: 'min(100%, 360px)',
	align: 'center',
} as const;

function downloadSticker(file: string) {
	const base = file.split('/').pop() ?? file;
	const a = document.createElement('a');
	a.href = `/stickers/${file}@2x.png`;
	a.download = `hack-vn-${base}-sticker.png`;
	a.setAttribute('aria-hidden', 'true');
	document.body.appendChild(a);
	a.click();
	a.remove();
}

interface StickerButtonSignature {
	Element: HTMLButtonElement;
	Args: {
		sticker: Sticker;
		caption?: string;
	};
}

class StickerButton extends Component<StickerButtonSignature> {
	@tracked peeling = false;
	@tracked loaded = false;
	@tracked failed = false;

	get style() {
		return htmlSafe(
			`--dt-sticker-rot: ${this.args.sticker.rot}deg; width: ${this.args.sticker.width}; align-self: ${this.args.sticker.align};`,
		);
	}

	get src(): string {
		return `/stickers/${this.args.sticker.file}.png`;
	}

	handleLoad = () => {
		this.loaded = true;
	};

	handleError = () => {
		this.failed = true;
	};

	handleAnimationEnd = () => {
		this.peeling = false;
	};

	handleClick = () => {
		if (this.peeling) return;
		downloadSticker(this.args.sticker.file);
		if (
			window.matchMedia('(prefers-reduced-motion: reduce)').matches
		) {
			return;
		}
		this.peeling = true;
	};

	<template>
		{{#unless this.failed}}
			<button
				type="button"
				class="dt-sticker-btn
					{{if this.peeling 'is-peeling'}}"
				style={{this.style}}
				aria-label="Bóc ra và tải sticker {{@sticker.label}}"
				title="Bóc tôi ra!"
				...attributes
				{{on "click" this.handleClick}}
			>
				<span
					class="dt-sticker-lift
						{{unless
							this.loaded
							'is-hidden'}}"
					{{on
						"animationend"
						this.handleAnimationEnd
					}}
				>
					<img
						src={{this.src}}
						alt={{@sticker.label}}
						class="dt-sticker-img"
						draggable={{false}}
						loading="lazy"
						decoding="async"
						{{on "load" this.handleLoad}}
						{{on "error" this.handleError}}
					/>
				</span>
			</button>
			{{#if (and this.loaded @caption)}}
				<p class="dt-sticker-caption">{{@caption}}</p>
			{{/if}}
		{{/unless}}
	</template>
}

interface PeelStickerSignature {
	Args: {
		tool: string;
		label: string;
	};
}

const TOOL_STICKER_CAPTION = 'Có sticker đây! Bóc nó ra để tải về.';

const PeelSticker: TOC<PeelStickerSignature> = <template>
	<StickerButton
		@sticker={{hash
			file=(concat "lousy/" @tool)
			label=@label
			rot=LOUSY_STICKER.rot
			width=LOUSY_STICKER.width
			align=LOUSY_STICKER.align
		}}
		@caption={{TOOL_STICKER_CAPTION}}
		aria-label="Sticker (nhãn)"
		{{! @glint-expect-error: ARIA 1.3, not in glint's attribute list }}
		aria-description={{@label}}
	/>
</template>;

const WALL_HEADING = 'Sticker';

const WALL_BLURB =
	"Miễn phí lấy về. Bóc một cái ra và nó sẽ tải về một PNG độ phân giải cao để bạn tự in!";

const StickerWall: TOC<{ Element: HTMLElement }> = <template>
	<section class="dt-sticker-wall">
		<h2 class="dt-sticker-wall-title">{{WALL_HEADING}}</h2>
		<p class="dt-sticker-wall-blurb">{{WALL_BLURB}}</p>
		<div class="dt-sticker-bin">
			{{#each WALL_STICKERS key="file" as |sticker|}}
				<StickerButton @sticker={{sticker}} />
			{{/each}}
		</div>
	</section>
</template>;

export { StickerWall, PeelSticker };