import Component from '@glimmer/component';
import { tracked } from '@glimmer/tracking';
import { registerDestructor } from '@ember/destroyable';
import { on } from '@ember/modifier';
import { service } from '@ember/service';
import { htmlSafe } from '@ember/template';
import type Owner from '@ember/owner';
import CanonAspectPopover from 'hackvncanon/components/canon-aspect-popover';
import CanonButton from 'hackvncanon/components/canon-button';
import CanonCanvas from 'hackvncanon/components/canon-canvas';
import CanonColourWell from 'hackvncanon/components/canon-colour-well';
import CanonHeading from 'hackvncanon/components/canon-heading';
import CanonLoader from 'hackvncanon/components/canon-loader';
import CanonPageStrip, {
	pageStripHeight,
	type CanonPage,
} from 'hackvncanon/components/canon-page-strip';
import CanonRow from 'hackvncanon/components/canon-row';
import CanonRows from 'hackvncanon/components/canon-rows';
import CanonSegmented from 'hackvncanon/components/canon-segmented';
import CanonSplit from 'hackvncanon/components/canon-split';
import CanonStatus from 'hackvncanon/components/canon-status';
import CanonTiles from 'hackvncanon/components/canon-tiles';
import { parseHex, type Rgb } from 'hackvncanon/lib/colour';
import { stem } from 'hackvncanon/lib/files';
import { springEasing } from 'hackvncanon/lib/motion';
import type CanonToastService from 'hackvncanon/services/canon-toast';
import { IconSvg } from 'hack-vn/components/icon';
import { downloadBlob } from 'hack-vn/lib/download';
import type { NamedBlob } from 'hack-vn/lib/zip-files';
import { passAlong } from 'hack-vn/lib/flow-hooks';
import filePaste from 'hack-vn/modifiers/file-paste';
import { bytes } from 'hack-vn/components/tools/matte-genny/matte';
import DownloadAll from 'hack-vn/components/tools/media/download-all';
import Drop from 'hack-vn/components/tools/media/drop';
import Picture from 'hack-vn/components/tools/scroll-genny/picture';
import {
	drawSlide,
	drawnPanorama,
	fileName,
	geometry,
	pngOf,
	decode,
	maxRatioSide,
	presets,
	type Fill,
} from 'hack-vn/components/tools/scroll-genny/scroll';
import './scroll-genny/scroll-genny.css';

const loadFailed = 'Không thể đọc ảnh. Hãy thử tệp khác.';
const shapes = ['4:5 Dọc', '1:1 Vuông'];
const clampSide = (side: number) =>
	Math.min(Math.max(Math.round(side), 1), maxRatioSide);
const fills = ['Mờ', 'Màu trơn'];

const spring = htmlSafe(`--scroll-spring: ${springEasing(0.8)}`);

const Trash = <template><IconSvg @name="trash-2" /></template>;

interface Source {
	full: ImageBitmap;
	preview: ImageBitmap;
	stem: string;
}

function launchFlags() {
	const query = new URLSearchParams(window.location.search);
	const index = (name: string) =>
		Math.abs(Number(query.get(name)) || 0) % 2;
	const ratio = (query.get('scrollRatio') ?? '')
		.split(':')
		.map(Number)
		.filter((side) => side > 0);
	const preset = presets[index('scrollShape')]!;
	return {
		ratio:
			ratio.length === 2
				? ratio.map(clampSide)
				: [preset.width, preset.height],
		fill: index('scrollFill'),
		colour: parseHex(query.get('scrollColour') ?? '') ?? [0, 0, 0],
		sample: query.has('scrollSample'),
	};
}

export default class ScrollGenny extends Component {
	@service('canon-toast') declare toast: CanonToastService;

	@tracked ratioW: number;
	@tracked ratioH: number;
	@tracked fill: number;
	@tracked colour: Rgb;
	@tracked source?: Source;
	@tracked failed = false;
	@tracked exporting = false;
	@tracked slides: string[] = [];

	drop = new Drop('image/*', (file) => this.load(file));

	#loading = 0;
	#rendering = 0;
	#frame = 0;

	constructor(owner: Owner, args: object) {
		super(owner, args);
		const flags = launchFlags();
		[this.ratioW, this.ratioH] = flags.ratio as [number, number];
		this.fill = flags.fill;
		this.colour = flags.colour;
		if (flags.sample) void drawnPanorama().then(this.load);
		registerDestructor(this, () => {
			cancelAnimationFrame(this.#frame);
			this.#release();
		});
	}

	get geometry() {
		const full = this.source?.full;
		return full
			? geometry(
					full.width,
					full.height,
					this.ratioW / this.ratioH,
				)
			: undefined;
	}

	get shape() {
		const at = presets.findIndex(
			(p) => p.width * this.ratioH === p.height * this.ratioW,
		);
		return at < 0 ? null : at;
	}

	get fillChoice(): Fill {
		return this.fill === 1 ? bytes(this.colour) : 'blur';
	}

	get needsFill() {
		return this.geometry?.needsFill ?? false;
	}

	get showsColour() {
		return this.needsFill && this.fill === 1;
	}

	get fillNotNeeded() {
		return !!this.geometry && !this.needsFill;
	}

	get sourceText() {
		const full = this.source?.full;
		return full ? `${full.width} × ${full.height} px` : '';
	}

	get bannerAspect() {
		const g = this.geometry;
		const ratio = g
			? (g.tileWidth * g.slideCount) / g.tileHeight
			: 0;
		return Math.min(Math.max(ratio, 2), 4);
	}

	get tiles() {
		const g = this.geometry;
		const fit = g
			? g.needsFill
				? 'Tô kín mép'
				: 'Vừa khít'
			: '—';
		return [
			{ label: 'Số lượng', value: g ? `${g.slideCount}` : '—' },
			{
				label: 'Kích thước',
				value: g
					? `${g.tileWidth} × ${g.tileHeight} px`
					: '—',
			},
			{ label: 'Cách khớp', value: fit },
		];
	}

	get pages(): CanonPage[] {
		const g = this.geometry;
		if (!g) return [];
		const size = { width: g.tileWidth, height: g.tileHeight };
		return this.slides.map((picture) => ({ size, picture }));
	}

	get zipName() {
		return `${this.source?.stem ?? 'image'}-scroll.zip`;
	}

	get exportDisabled() {
		return !this.source || this.exporting;
	}

	menu = (index: number) => [
		{
			title: passAlong('Tải xuống'),
			action: () => void this.export(index),
		},
		{ title: 'Sao chép', action: () => void this.copy(index) },
	];

	load = (file: File) => {
		const id = ++this.#loading;
		void decode(file).then(
			({ full, preview }) => {
				if (id !== this.#loading) {
					full.close();
					preview.close();
					return;
				}
				this.#release();
				this.source = {
					full,
					preview,
					stem: stem(file.name) || 'image',
				};
				this.failed = false;
				this.#rerender();
			},
			() => {
				if (id !== this.#loading) return;
				this.clear();
				this.failed = true;
			},
		);
	};

	clear = () => {
		this.#loading++;
		this.#release();
		this.source = undefined;
		this.failed = false;
	};

	pickShape = (index: number) => {
		const preset = presets[index]!;
		this.setRatio(preset.width, preset.height);
	};

	setRatio = (width: number, height: number) => {
		this.ratioW = width;
		this.ratioH = height;
		this.#rerender();
	};

	pickFill = (index: number) => {
		this.fill = index;
		this.#rerender();
	};

	pickColour = (colour: Rgb) => {
		this.colour = colour;
		this.#rerender();
	};

	slideFiles = async (): Promise<NamedBlob[]> => {
		const { source, geometry: g } = this;
		if (!source || !g) return [];
		const fill = this.fillChoice;
		this.exporting = true;
		try {
			const files: NamedBlob[] = [];
			for (let i = 0; i < g.slideCount; i++) {
				const blob = await pngOf(
					drawSlide(source.full, g, i, fill),
				);
				if (!blob || source !== this.source) return [];
				files.push({
					name: fileName(source.stem, i),
					blob,
				});
			}
			return files;
		} finally {
			this.exporting = false;
		}
	};

	async export(index: number) {
		const { source, geometry: g } = this;
		if (!source || !g || this.exporting) return;
		this.exporting = true;
		try {
			const blob = await pngOf(
				drawSlide(
					source.full,
					g,
					index,
					this.fillChoice,
				),
			);
			if (blob && source === this.source)
				downloadBlob(
					blob,
					fileName(source.stem, index),
				);
		} finally {
			this.exporting = false;
		}
	}

	async copy(index: number) {
		const { source, geometry: g } = this;
		if (!source || !g) return;
		const blob = await pngOf(
			drawSlide(source.full, g, index, this.fillChoice),
		);
		if (!blob) return;
		try {
			await navigator.clipboard.write([
				new ClipboardItem({ 'image/png': blob }),
			]);
		} catch {
			return;
		}
		this.toast.show();
	}

	select = (index: number) => void this.export(index);

	#rerender() {
		cancelAnimationFrame(this.#frame);
		this.#frame = requestAnimationFrame(() => void this.#render());
	}

	async #render() {
		const { source, geometry: g } = this;
		const id = ++this.#rendering;
		if (!source || !g) return;
		const fill = this.fillChoice;
		const blobs = await Promise.all(
			Array.from({ length: g.slideCount }, (_, i) =>
				pngOf(drawSlide(source.preview, g, i, fill)),
			),
		);
		if (id !== this.#rendering || source !== this.source) return;
		this.#revokeSlides();
		this.slides = blobs.map((blob) =>
			blob ? URL.createObjectURL(blob) : '',
		);
	}

	#revokeSlides() {
		this.slides.forEach((url) => url && URL.revokeObjectURL(url));
		this.slides = [];
	}

	#release() {
		this.#rendering++;
		this.#revokeSlides();
		const source = this.source;
		if (!source) return;
		source.full.close();
		source.preview.close();
	}

	<template>
		<CanonSplit
			class="scroll-genny"
			@collapsesTo={{120}}
			style={{spring}}
			{{filePaste this.load accept="image/*"}}
			{{on "dragover" this.drop.enter}}
			{{on "dragleave" this.drop.leave}}
			{{on "drop" this.drop.drop}}
		>
			<:banner>
				<CanonCanvas
					@aspect={{this.bannerAspect}}
					@maxHeight={{360}}
					@background="var(--canon-muted)"
				>
					<Picture
						@geometry={{this.geometry}}
						@slides={{this.slides}}
						@busy={{this.exporting}}
						@over={{this.drop.over}}
						@onFile={{this.load}}
					/>
				</CanonCanvas>
			</:banner>
			<:sidebar>
				{{#if this.source}}
					<CanonRows @framed={{true}}>
						<CanonHeading @text="Nguồn" />
						<CanonRow
							class="scroll-source"
							@title={{this.source.stem}}
							@detail={{this.sourceText}}
							@form="flush"
						>
							<CanonButton
								@kind="cell"
								@text="Xóa"
								@icon={{Trash}}
								@onClick={{this.clear}}
							/>
						</CanonRow>
					</CanonRows>
				{{else if this.failed}}
					<CanonRows @framed={{true}}>
						<CanonStatus
							@text={{loadFailed}}
							@tone="warn"
							@row={{true}}
						/>
					</CanonRows>
				{{/if}}
				<CanonRows @framed={{true}}>
					<CanonHeading @text="Dạng" />
					<CanonSegmented
						class="scroll-shapes"
						@items={{shapes}}
						@selected={{this.shape}}
						@onChange={{this.pickShape}}
					/>
					<CanonRow
						class="scroll-ratio"
						@title="Tỷ lệ"
						@form="flush"
						as |titleId|
					>
						<CanonAspectPopover
							@width={{this.ratioW}}
							@height={{this.ratioH}}
							@presets={{presets}}
							@max={{maxRatioSide}}
							@labelledBy={{titleId}}
							@onChange={{this.setRatio}}
						/>
					</CanonRow>
					<CanonHeading @text="Tô màu" />
					<CanonSegmented
						class="scroll-fills"
						@items={{fills}}
						@selected={{this.fill}}
						@disabled={{if
							this.needsFill
							false
							true
						}}
						@onChange={{this.pickFill}}
					/>
					{{#if this.showsColour}}
						<CanonColourWell
							@label="Màu sắc"
							@colour={{this.colour}}
							@onChange={{this.pickColour}}
						/>
					{{/if}}
					{{#if this.fillNotNeeded}}
						<CanonStatus
							class="scroll-not-needed"
							@text="Không cần thiết"
							@tone="muted"
							@row={{true}}
						/>
					{{/if}}
					<DownloadAll
						class="scroll-export"
						@files={{this.slideFiles}}
						@zipName={{this.zipName}}
						@disabled={{this.exportDisabled}}
					/>
					{{#if this.exporting}}
						<CanonRow @title="Đang xử lý…">
							<CanonLoader />
						</CanonRow>
					{{/if}}
				</CanonRows>
			</:sidebar>
			<:main>
				<CanonRows @framed={{true}}>
					<CanonHeading @text="Các trang" />
					<CanonTiles @items={{this.tiles}} />
				</CanonRows>
				<CanonCanvas
					@height={{pageStripHeight}}
					@background="var(--canon-muted)"
					@boxing="unlessWide"
				>
					<CanonPageStrip
						class="scroll-strip-pages"
						@pages={{this.pages}}
						@empty="Slides"
						@menu={{this.menu}}
						@onSelect={{this.select}}
					/>
				</CanonCanvas>
			</:main>
		</CanonSplit>
	</template>
}

