import Component from '@glimmer/component';
import { cached, tracked } from '@glimmer/tracking';
import { on } from '@ember/modifier';
import { eq } from 'ember-truth-helpers';
import CanonSegmented from 'hackvncanon/components/canon-segmented';
import CanonSwitch from 'hackvncanon/components/canon-switch';
import PaperMenu from 'hack-vn/components/errata/paper-menu';
import { Cell } from 'hack-vn/components/substrata/editor/cells';
import ToolPanel, {
	AnchorPicker,
	Field,
	Group,
	InputField,
	PageScope,
	PageScopeState,
	Segmented,
	readText,
} from 'hack-vn/components/errata/tool-panel';
import {
	flipAnchor,
	pageSize,
	rotateAnchor,
	totalRotation,
	type Anchor,
	type ErrataPage,
	type PageResize,
	type ResizeMode,
} from 'hack-vn/lib/errata/doc-model';
import { resizePages } from 'hack-vn/lib/errata/page-ops';
import {
	currentPage,
	getPageIndex,
	store,
	subscribePage,
} from 'hack-vn/lib/errata/store';
import { closeMode, onMode } from 'hack-vn/lib/errata/ui';
import {
	BLEED_MM,
	MM_TO_POINTS,
	PAPER_SIZES,
} from 'hack-vn/lib/imposition';
import { findPaperSize, matchPaperSize } from 'hack-vn/lib/paper-sizes';
import { TrackedExternal } from 'hack-vn/lib/tracked-external';
import './page-size-panel.css';

const PRESET_IDS = ['a4', 'a3', 'sra4', 'letter', 'legal', 'tabloid'];
const PRESETS = PRESET_IDS.map((id) => {
	const size = PAPER_SIZES.find((p) => p.id === id)!;
	return { ...size, value: id, label: size.label.split(' ')[0]! };
});

const PRESET_LABELS = PRESETS.map((p) => p.label);

const PLACEMENTS = [
	{ value: 'anchor', label: 'Neo theo trang' },
	{ value: 'resample', label: 'Lấy mẫu lại' },
] as const;

const RESAMPLES = [
	{ value: 'fit', label: 'Vừa trang' },
	{ value: 'fill', label: 'Lấp đầy trang' },
] as const;

function mm(points: number): string {
	return (points / MM_TO_POINTS).toFixed(1).replace(/\.0$/, '');
}

function parseMm(value: string): number | null {
	const n = Number(value.replace(',', '.'));
	return Number.isFinite(n) && n > 0 ? n * MM_TO_POINTS : null;
}

export default class PageSizePanel extends Component<{
	Args: { open: boolean };
}> {
	doc = new TrackedExternal(store.subscribe, store.getSnapshot);
	pageIndex = new TrackedExternal(subscribePage, getPageIndex);
	@tracked width = '';
	@tracked height = '';
	@tracked placement: 'anchor' | 'resample' = 'anchor';
	@tracked resample: 'fit' | 'fill' = 'fit';
	@tracked anchor: Anchor = 'top-left';
	@tracked bleed = false;
	@tracked otherId = 'custom';
	pages = new PageScopeState('current');
	#off = onMode('page-size', {
		enter: () => {
			const page = currentPage();
			if (page) this.seed(page);
		},
	});

	willDestroy() {
		super.willDestroy();
		this.doc.unsubscribe();
		this.pageIndex.unsubscribe();
		this.#off();
	}

	seed(page: ErrataPage) {
		const { width, height } = pageSize(page);
		const turns = totalRotation(page) / 90;
		const bleed = page.resize?.bleed ?? 0;
		this.width = mm(width - 2 * bleed);
		this.height = mm(height - 2 * bleed);
		this.bleed = bleed > 0;
		const mode: ResizeMode = page.resize?.mode ?? 'anchor';
		this.placement = mode === 'anchor' ? 'anchor' : 'resample';
		this.resample = mode === 'fill' ? 'fill' : 'fit';
		this.anchor = page.resize
			? rotateAnchor(
					flipAnchor(page.resize.anchor, page),
					turns,
				)
			: 'top-left';
		this.otherId = 'custom';
	}

	@cached
	get indices(): number[] | null {
		return this.pages.indices(
			this.doc.current?.pages.length ?? 0,
			this.pageIndex,
		);
	}

	setWidth = (v: string) => {
		this.width = v;
		this.otherId = 'custom';
	};

	setHeight = (v: string) => {
		this.height = v;
		this.otherId = 'custom';
	};

	#setMm(widthMm: number, heightMm: number) {
		const landscape = this.isLandscape;
		this.width = String(landscape ? heightMm : widthMm);
		this.height = String(landscape ? widthMm : heightMm);
	}

	preset = (id: string) => {
		const size = PRESETS.find((p) => p.id === id);
		if (!size) return;
		this.#setMm(size.widthMm, size.heightMm);
		this.otherId = 'custom';
	};

	pickOther = (id: string) => {
		const size = findPaperSize(id);
		if (!size) return;
		this.#setMm(size.widthMm, size.heightMm);
		this.otherId = id;
	};

	get isLandscape() {
		return (parseMm(this.width) ?? 0) > (parseMm(this.height) ?? 0);
	}

	get activePreset(): string | null {
		const w = parseMm(this.width);
		const h = parseMm(this.height);
		if (w === null || h === null) return null;
		return matchPaperSize(w, h, PRESETS) ?? null;
	}

	get presetIndex(): number {
		return PRESETS.findIndex((p) => p.id === this.activePreset);
	}

	pickPreset = (index: number) => this.preset(PRESETS[index]!.id);

	swap = () => {
		[this.width, this.height] = [this.height, this.width];
	};

	setBleed = (on: boolean) => (this.bleed = on);
	setPlacement = (placement: 'anchor' | 'resample') =>
		(this.placement = placement);
	setAnchor = (anchor: Anchor) => (this.anchor = anchor);
	setResample = (resample: 'fit' | 'fill') => (this.resample = resample);

	get valid() {
		return (
			parseMm(this.width) !== null &&
			parseMm(this.height) !== null &&
			this.indices !== null
		);
	}

	get targets(): Set<string> {
		const pages = this.doc.current?.pages ?? [];
		return new Set(
			(this.indices ?? []).flatMap((i) =>
				pages[i] ? [pages[i].id] : [],
			),
		);
	}

	resizeFor(page: ErrataPage, w: number, h: number): PageResize {
		const turns = totalRotation(page) / 90;
		const swap = turns % 2 !== 0;
		const bleed = this.bleed ? BLEED_MM * MM_TO_POINTS : 0;
		return {
			width: (swap ? h : w) + 2 * bleed,
			height: (swap ? w : h) + 2 * bleed,
			mode:
				this.placement === 'anchor'
					? 'anchor'
					: this.resample,
			anchor: flipAnchor(
				rotateAnchor(this.anchor, -turns),
				page,
			),
			...(bleed > 0 ? { bleed } : {}),
		};
	}

	apply = () => {
		const w = parseMm(this.width);
		const h = parseMm(this.height);
		if (w === null || h === null || this.indices === null) return;
		resizePages(this.targets, (page) => this.resizeFor(page, w, h));
		closeMode();
	};

	reset = () => {
		if (this.indices === null) return;
		resizePages(this.targets, () => null);
		closeMode();
	};

	<template>
		<ToolPanel
			@open={{@open}}
			@mode="page-size"
			@icon="scaling"
			@label="Kích thước trang"
			@onCancel={{closeMode}}
			@onApply={{this.apply}}
			@canApply={{this.valid}}
		>
			<:actions>
				<Cell
					@label="Đặt lại"
					@icon="undo-2"
					@text="Đặt lại"
					@disabled={{if this.indices false true}}
					@onClick={{this.reset}}
				/>
			</:actions>
			<:default>
				<Group class="is-tall">
					<Field @label="Thiết lập sẵn">
						<CanonSegmented
							class="err-mode-seg"
							@items={{PRESET_LABELS}}
							@columns={{3}}
							@selected={{this.presetIndex}}
							@onChange={{this.pickPreset}}
							aria-label="Thiết lập sẵn"
						/>
						<PaperMenu
							class="err-paper-other"
							@value={{this.otherId}}
							@label="Khổ giấy"
							@placeholder="Khác…"
							@onChange={{this.pickOther}}
						/>
					</Field>
					<Field @label="Kích thước">
						<input
							class="err-mode-input err-size-input"
							inputmode="decimal"
							aria-label="Chiều rộng"
							value={{this.width}}
							{{on
								"input"
								(readText
									this.setWidth
								)
							}}
						/>
						<Cell
							class="err-swap"
							@label="Đổi chiều"
							@icon="arrow-left-right"
							@onClick={{this.swap}}
						/>
						<input
							class="err-mode-input err-size-input"
							inputmode="decimal"
							aria-label="Chiều cao"
							value={{this.height}}
							{{on
								"input"
								(readText
									this.setHeight
								)
							}}
						/>
						<span class="err-unit">mm</span>
					</Field>
					<InputField @label="Tràn lề">
						<CanonSwitch
							@on={{this.bleed}}
							@onChange={{this.setBleed}}
							aria-label="Tràn lề"
						/>
						<span class="err-unit">3 mm</span>
					</InputField>
				</Group>
				<Group>
					<Field @label="Nội dung">
						<Segmented
							@options={{PLACEMENTS}}
							@value={{this.placement}}
							@onChange={{this.setPlacement}}
						/>
					</Field>
					{{#if (eq this.placement "anchor")}}
						<AnchorPicker
							@value={{this.anchor}}
							@onChange={{this.setAnchor}}
						/>
					{{else}}
						<Field @label="Tỷ lệ">
							<Segmented
								@options={{RESAMPLES}}
								@value={{this.resample}}
								@onChange={{this.setResample}}
							/>
						</Field>
					{{/if}}
				</Group>
				<PageScope
					@state={{this.pages}}
					@invalid={{if this.indices false true}}
				/>
			</:default>
		</ToolPanel>
	</template>
}

