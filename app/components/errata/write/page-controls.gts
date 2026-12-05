import { fn } from '@ember/helper';
import { on } from '@ember/modifier';
import { htmlSafe, type SafeString } from '@ember/template';
import { tracked } from '@glimmer/tracking';
import { modifier } from 'ember-modifier';
import { eq } from 'ember-truth-helpers';
import CanonButton from 'hackvncanon/components/canon-button';
import CanonColourWell from 'hackvncanon/components/canon-colour-well';
import CanonGrid from 'hackvncanon/components/canon-grid';
import CanonHeading from 'hackvncanon/components/canon-heading';
import CanonNumberField from 'hackvncanon/components/canon-number-field';
import CanonRow from 'hackvncanon/components/canon-row';
import CanonRows from 'hackvncanon/components/canon-rows';
import CanonSwitch from 'hackvncanon/components/canon-switch';
import { clamp } from 'hackvncanon/lib/number';
import {
	Choice,
	Segmented,
	Slider,
} from 'hack-vn/components/errata/tool-panel';
import { IconSvg } from 'hack-vn/components/icon';
import { Cell } from 'hack-vn/components/substrata/editor/cells';
import {
	MenuCell,
	PopoverCell,
	type BarMenuEntry,
} from 'hack-vn/components/substrata/editor/tool-bar/bar-cells';
import PaperPopover from 'hack-vn/components/tools/paper-sizes/popover';
import {
	resetSize,
	toggleCaption,
} from 'hack-vn/lib/errata/write/image-edit';
import {
	marginGuide,
	rulers,
	type MarginGuide,
} from 'hack-vn/lib/errata/write/editor';
import {
	focusEditor,
	registerTabs,
} from 'hack-vn/lib/errata/write/view';
import { TrackedExternal } from 'hack-vn/lib/tracked-external';
import { MM_TO_POINTS } from 'hack-vn/lib/paper-sizes';
import {
	BORDER_KINDS,
	DISTANCES,
	FormatState,
	GAPS,
	MARGIN_PRESETS,
	MAX_SIZE,
	MIN_SIZE,
	SCRIPTS,
	SIZES,
	SPACINGS,
	openLink,
} from './format-bar';
import { DEFAULT_GUTTER } from 'hack-vn/lib/errata/write/layout';
import { FIELDS } from './insert-menu';
import SetupPanel, { PAPER_MAX, PAPER_MIN } from './setup-panel';
import TableMenu from './table-menu';

export const isolate = modifier((el: HTMLElement) => {
	const stop = (e: Event) => e.stopPropagation();
	el.addEventListener('pointerdown', stop);
	return () => el.removeEventListener('pointerdown', stop);
});

const inert = modifier((el: HTMLElement, [open]: [boolean]) => {
	el.inert = !open;
});

const drawer = modifier((el: HTMLElement, [open]: [boolean]) => {
	el.inert = !open;
	if (open)
		el.parentElement?.scrollIntoView({
			block: 'nearest',
			inline: 'nearest',
			behavior: 'smooth',
		});
});

type TabId = 'paper' | 'margins' | 'columns';
type Side = 'top' | 'bottom' | 'left' | 'right';

const TABS: [TabId, string][] = [
	['paper', 'Khổ giấy'],
	['margins', 'Lề'],
	['columns', 'Cột'],
];

const PRESETS = MARGIN_PRESETS.map(([value]) => ({ value }));
const SIDES: { side: Side; title: string }[] = [
	{ side: 'top', title: 'Trên' },
	{ side: 'bottom', title: 'Dưới' },
	{ side: 'left', title: 'Trái' },
	{ side: 'right', title: 'Phải' },
];
const ORIENTATIONS = [
	{ value: 'portrait', label: 'Dọc' },
	{ value: 'landscape', label: 'Ngang' },
] as const;
const GUIDES: { value: MarginGuide; label: string }[] = [
	{ value: 'off', label: 'Tắt' },
	{ value: 'border', label: 'Khung' },
	{ value: 'corners', label: 'Góc' },
];
const PREVIEW_W = 104;
const PREVIEW_H = 120;
const COLUMNS = [1, 2, 3].map((value) => ({ value }));

export class PageTabs extends SetupPanel {
	@tracked pane: TabId | null = null;
	@tracked shown = false;
	guide = new TrackedExternal(marginGuide.subscribe, marginGuide.get);
	ruled = new TrackedExternal(rulers.subscribe, rulers.get);

	willDestroy() {
		super.willDestroy();
		this.guide.unsubscribe();
		this.ruled.unsubscribe();
	}

	setGuide = (guide: MarginGuide) => marginGuide.set(guide);
	setRulers = (on: boolean) => rulers.set(on);

	get panes() {
		return TABS.map(([id, label]) => ({
			id,
			label,
			on: this.shown && this.pane === id,
		}));
	}

	pick = (id: TabId) => {
		if (this.shown && this.pane === id) return this.close();
		this.pane = id;
		this.shown = true;
	};

	close = () => {
		this.shown = false;
		focusEditor();
	};

	dismiss = modifier(() => {
		const down = (e: Event) => {
			const t = e.target as Element;
			if (this.shown && !t.closest('.err-tabs, .err-tabpane'))
				this.shown = false;
		};
		const key = (e: KeyboardEvent) => {
			if (!this.shown || e.key !== 'Escape') return;
			e.stopPropagation();
			this.close();
		};
		document.addEventListener('pointerdown', down, true);
		document.addEventListener('keydown', key, true);
		registerTabs((id) => {
			this.pane = id as TabId;
			this.shown = true;
		});
		return () => {
			registerTabs(null);
			document.removeEventListener('pointerdown', down, true);
			document.removeEventListener('keydown', key, true);
		};
	});

	get preset() {
		const m = this.setup?.margins;
		if (!m) return null;
		const sides = [m.top, m.right, m.bottom, m.left];
		const preset = MARGIN_PRESETS.find(([, mm]) =>
			sides.every(
				(v) => Math.abs(v - mm * MM_TO_POINTS) < 0.5,
			),
		);
		return preset?.[0] ?? null;
	}

	get preview() {
		const s = this.setup;
		if (!s) return null;
		const z = Math.min(PREVIEW_W / s.width, PREVIEW_H / s.height);
		const m = s.margins;
		const px = (pt: number) => `${(pt * z).toFixed(1)}px`;
		return {
			page: htmlSafe(
				`inline-size:${px(s.width)};block-size:${px(s.height)}`,
			),
			text: htmlSafe(
				`inset:${px(m.top)} ${px(m.right)} ${px(m.bottom)} ${px(m.left)};gap:${px(s.gutter ?? DEFAULT_GUTTER)}`,
			),
			columns: Array.from({ length: this.columns }),
		};
	}

	setPreset = (name: string) => {
		const mm = MARGIN_PRESETS.find(([n]) => n === name)?.[1];
		if (mm === undefined) return;
		const pt = mm * MM_TO_POINTS;
		this.update({
			margins: { top: pt, right: pt, bottom: pt, left: pt },
		});
	};

	<template>
		<div
			class="err-edge err-tabs"
			role="toolbar"
			aria-label="Bố cục"
			{{isolate}}
			{{this.dismiss}}
		>
			{{#each this.panes key="id" as |t|}}
				<button
					type="button"
					class="err-tab {{if t.on 'is-on'}}"
					aria-expanded={{if t.on "true" "false"}}
					data-tab={{t.id}}
					{{on "click" (fn this.pick t.id)}}
				>{{t.label}}</button>
			{{/each}}
		</div>
		<div
			class="err-edge err-tabpane {{if this.shown 'is-open'}}"
			role="group"
			aria-label="Bố cục"
			{{isolate}}
			{{inert this.shown}}
		>
			<CanonRows>
				{{#if (eq this.pane "paper")}}
					<PaperPopover
						@min={{PAPER_MIN}}
						@max={{PAPER_MAX}}
						@value={{this.paperId}}
						@label="Khổ giấy"
						@placement="bottom-start"
						@onPick={{this.pickPaper}}
					/>
					<Choice
						@label="Hướng giấy"
						@options={{ORIENTATIONS}}
						@value={{this.orientation}}
						@onChange={{this.pickOrientation}}
						@columns={{2}}
						data-pane="orientation"
					/>
				{{else if (eq this.pane "margins")}}
					<Choice
						@label="Mẫu"
						@options={{PRESETS}}
						@value={{this.preset}}
						@onChange={{this.setPreset}}
						@columns={{3}}
						data-pane="preset"
					/>
					<div class="err-marg">
						{{#each SIDES as |m|}}
							<div
								class="err-marg-{{m.side}}"
							>
								<CanonNumberField
									@value={{this.margin
										m.side
									}}
									@min={{0}}
									@max={{200}}
									@unit="mm"
									@label={{m.title}}
									@onChange={{fn
										this.setMargin
										m.side
									}}
									data-pane-margin={{m.side}}
								/>
							</div>
						{{/each}}
						{{#if this.preview}}
							<div
								class="err-marg-page"
								style={{this.preview.page}}
								aria-hidden="true"
							>
								<div
									class="err-marg-text"
									style={{this.preview.text}}
								>
									{{#each
										this.preview.columns
									}}
										<i
										></i>
									{{/each}}
								</div>
							</div>
						{{/if}}
					</div>
					<Choice
						@label="Đường căn"
						@options={{GUIDES}}
						@value={{this.guide.current}}
						@onChange={{this.setGuide}}
						@columns={{3}}
						data-pane="guide"
					/>
					<CanonRow @title="Thước" as |id|>
						<CanonSwitch
							aria-labelledby={{id}}
							@on={{this.ruled.current}}
							@onChange={{this.setRulers}}
							data-pane="rulers"
						/>
					</CanonRow>
				{{else if (eq this.pane "columns")}}
					<Choice
						@label="Cột"
						@options={{COLUMNS}}
						@value={{this.columns}}
						@onChange={{this.setColumns}}
						@columns={{3}}
						data-pane="columns"
					/>
					{{#if this.multiColumn}}
						<CanonRow
							@title="Khoảng cách cột"
							@form="flush"
							as |id|
						>
							<CanonNumberField
								@value={{this.gutter}}
								@min={{0}}
								@max={{100}}
								@unit="mm"
								@labelledBy={{id}}
								@onChange={{this.setGutter}}
							/>
						</CanonRow>
					{{/if}}
				{{/if}}
			</CanonRows>
		</div>
	</template>
}

const bar = (colour: string | undefined) =>
	htmlSafe(`--err-swatch:${colour ?? 'transparent'}`);

export class ParaDrawer extends FormatState<{
	Args: { style: SafeString; open: boolean };
}> {
	get textBar() {
		return bar(this.char.colour ?? '#000000');
	}

	get markBar() {
		return bar(this.char.highlight);
	}

	get lineText() {
		const line = this.spacing.line;
		return line === null ? 'Mixed' : String(line);
	}

	get borderTitle() {
		return BORDER_KINDS.find((k) => k.value === this.border)!.label;
	}

	get borderItems(): BarMenuEntry[] {
		return BORDER_KINDS.map((k) => ({
			title: k.label,
			kind: 'radio',
			checked: k.value === this.border,
			run: () => this.setBorder(k.value),
		}));
	}

	get linkText() {
		return this.linked ? 'Chỉnh sửa' : 'Thêm';
	}

	get captionText() {
		return this.captioned ? 'On' : 'Off';
	}

	step = (by: number) =>
		this.setSize(clamp(this.sizeValue + by, MIN_SIZE, MAX_SIZE));

	<template>
		<div class="err-edge err-drawer-clip" style={{@style}}>
			<div
				class="err-drawer {{if @open 'is-open'}}"
				role="group"
				aria-label="Định dạng"
				data-drawer="format"
				{{isolate}}
				{{drawer @open}}
			>
				{{#if this.image}}<CanonRows>
						<CanonRow
							@title="Bọc văn bản"
							@form="flush"
						>
							<MenuCell
								@label="Bọc văn bản"
								@text={{this.wrapTitle}}
								@items={{this.wrapItems}}
								@placement="left-start"
								data-format="wrap"
							/>
						</CanonRow>
						<CanonRow
							@title="Vị trí"
							@form="flush"
						>
							<MenuCell
								@label="Vị trí"
								@text={{this.sideTitle}}
								@items={{this.sideItems}}
								@disabled={{this.sideOff}}
								@placement="left-start"
								data-format="side"
							/>
						</CanonRow>
						{{#if this.image.image.float}}
							<CanonRow
								@title="Khoảng cách"
								@form="flush"
							>
								<PopoverCell
									@label="Khoảng cách"
									@text={{this.distanceText}}
									@placement="left-start"
									data-format="distance"
								>
									<CanonRows
									>
										<Choice
											@label="Khoảng cách"
											@options={{DISTANCES}}
											@value={{this.distance}}
											@onChange={{this.setDistance}}
											@columns={{6}}
										/>
									</CanonRows>
								</PopoverCell>
							</CanonRow>
						{{/if}}
						<CanonRow
							@title="Chú thích"
							@form="flush"
						>
							<Cell
								@label="Chú thích"
								@text={{this.captionText}}
								@selected={{this.captioned}}
								data-format="caption"
								@onClick={{toggleCaption}}
							/>
						</CanonRow>
						<CanonRow
							@title="Kích thước"
							@form="flush"
						>
							<Cell
								@label="Đặt lại kích thước"
								@text="Đặt lại"
								data-format="reset-size"
								@onClick={{resetSize}}
							/>
						</CanonRow>
					</CanonRows>{{else}}<CanonRows>
						<CanonRow
							@title="Kiểu"
							@form="flush"
						>
							<MenuCell
								class={{if
									this.suggestion
									"has-suggestion"
								}}
								@label="Kiểu"
								@text={{this.styleTitle}}
								@items={{this.styleItems}}
								@placement="left-start"
								data-format="style"
							/>
						</CanonRow>
						<CanonRow
							@title="Phông chữ"
							@form="flush"
						>
							<MenuCell
								@label="Phông chữ"
								@text={{this.fontTitle}}
								@items={{this.fontItems}}
								@placement="left-start"
								data-format="font"
							/>
						</CanonRow>
						<CanonRow
							@title="Kích thước"
							@form="flush"
						>
							<Cell
								@label="Giảm cỡ"
								@icon="minus"
								data-format="size-down"
								@onClick={{fn
									this.step
									-1
								}}
							/>
							<PopoverCell
								@label="Kích thước"
								@text={{this.sizeText}}
								@placement="left-start"
								data-format="size"
							>
								<CanonRows>
									<Slider
										@label="Kích thước"
										@value={{this.sizeValue}}
										@min={{6}}
										@max={{72}}
										@unit=" pt"
										@onChange={{this.setSize}}
									/>
									<Segmented
										@options={{SIZES}}
										@value={{this.size}}
										@onChange={{this.setSize}}
										@columns={{4}}
										@label="Kích thước"
									/>
									<CanonRow
										@title="Chính xác"
										@form="flush"
										as |id|
									>
										<CanonNumberField
											@value={{this.sizeValue}}
											@min={{MIN_SIZE}}
											@max={{MAX_SIZE}}
											@unit="pt"
											@labelledBy={{id}}
											@onChange={{this.setSize}}
										/>
									</CanonRow>
								</CanonRows>
							</PopoverCell>
							<Cell
								@label="Tăng cỡ"
								@icon="plus"
								data-format="size-up"
								@onClick={{fn
									this.step
									1
								}}
							/>
						</CanonRow>
					</CanonRows><CanonRows><CanonRow
							class="is-two"
							@title="Định dạng"
							@form="flush"
						>
							{{#each
								this.toggles
								key="key"
								as |t|
							}}
								<Cell
									class="is-q"
									@label={{t.label}}
									@icon={{t.icon}}
									@text={{t.text}}
									@selected={{t.on}}
									@tip="top"
									data-toggle={{t.key}}
									@onClick={{fn
										this.toggle
										t.key
										t.on
									}}
								/>
							{{/each}}
							{{#each
								SCRIPTS
								as |sc|
							}}
								<Cell
									class="is-h"
									@label={{sc.label}}
									@text={{sc.text}}
									@selected={{eq
										this.script
										sc.value
									}}
									@tip="top"
									@onClick={{fn
										this.setScript
										sc.value
									}}
								/>
							{{/each}}
						</CanonRow>
						<CanonRow
							class="is-two"
							@title="Màu sắc"
							@form="flush"
						>
							<PopoverCell
								class="err-swatch is-h"
								style={{this.textBar}}
								@label="Màu chữ"
								@text="Chữ"
								@placement="left-start"
								data-format="colour"
							>
								<CanonRows>
									<CanonColourWell
										@label="Màu chữ"
										@colour={{this.colour}}
										@onChange={{this.setColour}}
									/>
								</CanonRows>
							</PopoverCell>
							<PopoverCell
								class="err-swatch is-h"
								style={{this.markBar}}
								@label="Tô sáng"
								@text="Tô sáng"
								@placement="left-start"
								data-format="highlight"
							>
								<CanonRows>
									<CanonColourWell
										@label="Tô sáng"
										@colour={{this.highlight}}
										@onChange={{this.setHighlight}}
									/>
									<CanonButton
										@kind="segment"
										@text="Bỏ tô sáng"
										@onClick={{this.clearHighlight}}
									/>
								</CanonRows>
							</PopoverCell>
							<PopoverCell
								class="err-swatch is-f"
								style={{bar
									this.resolvedPara.shading
								}}
								@label="Nền đoạn văn"
								@text="Nền"
								@placement="left-start"
								data-format="shade"
							>
								<CanonRows>
									<CanonColourWell
										@label="Màu nền"
										@colour={{this.shading}}
										@onChange={{this.setShading}}
									/>
									<CanonButton
										@kind="segment"
										@text="Bỏ màu nền"
										@onClick={{this.clearShading}}
									/>
								</CanonRows>
							</PopoverCell>
						</CanonRow>
						<CanonRow
							@title="Liên kết"
							@form="flush"
						>
							<Cell
								@label="Liên kết"
								@text={{this.linkText}}
								@selected={{this.linked}}
								data-format="link"
								@onClick={{openLink}}
							/>
						</CanonRow>
					</CanonRows><CanonRows><CanonRow
							@title="Căn chỉnh"
							@form="flush"
						>
							{{#each
								this.aligns
								key="a"
								as |a|
							}}
								<Cell
									@label={{a.title}}
									@icon={{a.icon}}
									@selected={{a.on}}
									@tip="top"
									data-align={{a.a}}
									@onClick={{fn
										this.setAlign
										a.a
									}}
								/>
							{{/each}}
						</CanonRow>
						<CanonRow
							@title="Danh sách"
							@form="flush"
						>
							<Cell
								@label="Gạch đầu dòng"
								@text="Dấu đầu dòng"
								@selected={{eq
									this.listKind
									"bullet"
								}}
								data-format="bullets"
								@onClick={{fn
									this.list
									"bullet"
								}}
							/>
							<Cell
								@label="Đánh số"
								@text="Số"
								@selected={{eq
									this.listKind
									"number"
								}}
								data-format="numbers"
								@onClick={{fn
									this.list
									"number"
								}}
							/>
						</CanonRow>
						<CanonRow
							@title="Thụt lề"
							@form="flush"
						>
							<Cell
								@label="Tăng thụt lề"
								@icon="arrow-right-to-line"
								@tip="top"
								data-format="indent"
								@onClick={{this.indentMore}}
							/>
							<Cell
								@label="Giảm thụt lề"
								@icon="arrow-left-to-line"
								@tip="top"
								data-format="outdent"
								@onClick={{this.outdent}}
							/>
						</CanonRow>
						<CanonRow
							@title="Khoảng cách"
							@form="flush"
						>
							<PopoverCell
								@label="Khoảng cách"
								@text={{this.lineText}}
								@placement="left-start"
								data-format="spacing"
							>
								<CanonRows>
									<Choice
										@label="Dòng"
										@options={{SPACINGS}}
										@value={{this.spacing.line}}
										@onChange={{fn
											this.setSpace
											"lineSpacing"
										}}
										@columns={{4}}
									/>
									<Choice
										@label="Trước"
										@options={{GAPS}}
										@value={{this.spacing.before}}
										@onChange={{fn
											this.setSpace
											"spaceBefore"
										}}
										@columns={{7}}
									/>
									<Choice
										@label="Sau"
										@options={{GAPS}}
										@value={{this.spacing.after}}
										@onChange={{fn
											this.setSpace
											"spaceAfter"
										}}
										@columns={{7}}
									/>
								</CanonRows>
							</PopoverCell>
						</CanonRow>
						<CanonRow
							@title="Đường viền"
							@form="flush"
						>
							<MenuCell
								@label="Đường viền"
								@text={{this.borderTitle}}
								@items={{this.borderItems}}
								@placement="left-start"
								data-format="border"
							/>
						</CanonRow>

						<CanonButton
							class="is-break"
							@kind="segment"
							@text="Xóa định dạng"
							data-format="clear"
							@onClick={{this.clear}}
						/></CanonRows>{{/if}}
			</div>
		</div>
	</template>
}

export class InsertFlag extends FormatState<{
	Args: {
		style: SafeString;
		open: boolean;
		onToggle: () => void;
		onImage: () => void;
	};
}> {
	shut = () => {
		if (this.args.open) this.args.onToggle();
	};

	act = (run: () => void) => {
		run();
		this.shut();
	};

	get edgeFieldItems(): BarMenuEntry[] {
		return FIELDS.map((f) => ({
			title: f.text,
			run: () => this.act(() => this.inserts.field(f.kind)),
		}));
	}

	<template>
		<button
			type="button"
			class="err-edge err-flag is-plus {{if @open 'is-open'}}"
			style={{@style}}
			aria-label="Chèn"
			aria-expanded={{if @open "true" "false"}}
			data-flag-insert
			{{on "click" @onToggle}}
			{{isolate}}
		><IconSvg @name="plus" />Chèn</button>
		<div class="err-edge err-drawer-clip is-right" style={{@style}}>
			<div
				class="err-drawer {{if @open 'is-open'}}"
				role="group"
				aria-label="Chèn"
				data-drawer="insert"
				{{isolate}}
				{{drawer @open}}
			>
				<CanonRows>
					<CanonHeading @text="Trang" />
					<CanonGrid @columns={{2}}>
						<Cell
							@label="Trang bìa"
							@text="Trang bìa"
							@disabled={{this.covered}}
							data-edge-insert="cover"
							@onClick={{fn
								this.act
								this.inserts.cover
							}}
						/>
						<Cell
							@label="Số trang"
							@text="Số trang"
							data-edge-insert="page-numbers"
							@onClick={{fn
								this.act
								this.inserts.numbers
							}}
						/>
						<Cell
							@label="Ngắt trang"
							@text="Ngắt trang"
							data-edge-insert="page-break"
							@onClick={{fn
								this.act
								this.inserts.pageBreak
							}}
						/>
						<Cell
							@label="Ngắt phần"
							@text="Ngắt phần"
							data-edge-insert="section-break"
							@onClick={{fn
								this.act
								this.sectionBreak
							}}
						/>
					</CanonGrid>
					<CanonHeading @text="Tham chiếu" />
					<CanonGrid @columns={{2}}>
						<Cell
							@label="Mục lục"
							@text="Mục lục"
							@disabled={{this.hasToc}}
							data-edge-insert="toc"
							@onClick={{fn
								this.act
								this.inserts.contents
							}}
						/>
						<MenuCell
							@label="Trường"
							@text="Trường"
							@items={{this.edgeFieldItems}}
							@placement="left-start"
							data-edge-insert="field"
						/>
						<Cell
							@label="Chú thích cuối trang"
							@text="Chú thích cuối trang"
							data-edge-insert="footnote"
							@onClick={{fn
								this.act
								(fn
									this.inserts.note
									"foot"
								)
							}}
						/>
						<Cell
							@label="Chú thích cuối tài liệu"
							@text="Chú thích cuối tài liệu"
							data-edge-insert="endnote"
							@onClick={{fn
								this.act
								(fn
									this.inserts.note
									"end"
								)
							}}
						/>
					</CanonGrid>
					<CanonHeading @text="Đối tượng" />
					<CanonGrid @columns={{2}}>
						<TableMenu
							@phone={{true}}
							@tool="edge-table"
							@onInsert={{this.shut}}
							@text="Bảng"
						/>
						<Cell
							@label="Hình ảnh"
							@text="Hình ảnh"
							data-edge-insert="image"
							@onClick={{fn
								this.act
								@onImage
							}}
						/>
					</CanonGrid>
				</CanonRows>
			</div>
		</div>
	</template>
}

