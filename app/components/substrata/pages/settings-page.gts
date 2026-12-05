import Component from '@glimmer/component';
import { tracked } from '@glimmer/tracking';
import { fn } from '@ember/helper';
import { on } from '@ember/modifier';
import { LinkTo } from '@ember/routing';
import { service } from '@ember/service';
import type RouterService from '@ember/routing/router-service';
import { htmlSafe } from '@ember/template';
import { modifier } from 'ember-modifier';
import CanonButton from 'hackvncanon/components/canon-button';
import CanonGrid from 'hackvncanon/components/canon-grid';
import CanonHeading from 'hackvncanon/components/canon-heading';
import CanonMenuCell from 'hackvncanon/components/canon-menu-cell';
import CanonNumberField from 'hackvncanon/components/canon-number-field';
import CanonRow from 'hackvncanon/components/canon-row';
import CanonSegmented from 'hackvncanon/components/canon-segmented';
import CanonSwitch from 'hackvncanon/components/canon-switch';
import CanonTextCell from 'hackvncanon/components/canon-text-cell';
import { IconSvg } from 'hack-vn/components/icon';
import {
	Cell,
	Cells,
	PanelHeader,
} from 'hack-vn/components/substrata/editor/cells';
import { VERSION } from 'hack-vn/lib/build-flags';
import { COLOUR_NOTATIONS } from 'hack-vn/lib/colour-notation';
import { setArtboard } from 'hack-vn/lib/substrata/artboard-ops';
import type { Layer } from 'hack-vn/lib/substrata/doc-model';
import {
	canRedo,
	canUndo,
	getSnapshot,
	redo,
	subscribe,
	update,
} from 'hack-vn/lib/substrata/doc-store';
import {
	editorUi,
	type EditorEdge,
} from 'hack-vn/lib/substrata/editor-ui';
import { EXPORT_FORMATS } from 'hack-vn/lib/substrata/export-core';
import {
	openScene,
	saveScene,
	saveTemplate,
} from 'hack-vn/lib/substrata/file-ops';
import {
	getGuides,
	subscribeGuides,
	toggleGuide,
	type GuidesPref,
} from 'hack-vn/lib/substrata/guides-pref';
import { selectableLeafIds } from 'hack-vn/lib/substrata/layer-tree';
import { openModal } from 'hack-vn/lib/substrata/modal';
import {
	getPersistenceEnabled,
	setPersistenceEnabled,
	subscribePersistence,
} from 'hack-vn/lib/substrata/persistence-pref';
import { setSelection } from 'hack-vn/lib/substrata/selection';
import { toast } from 'hack-vn/lib/substrata/toast';
import { viewport } from 'hack-vn/lib/substrata/viewport';
import { TrackedExternal } from 'hack-vn/lib/tracked-external';
import type ColourNotationService from 'hack-vn/services/colour-notation';
import type ThemeService from 'hack-vn/services/theme';
import ThumbnailArt from './thumbnail-art';
import { pageState, type Hand } from './page-state';
import { ActionTile, flow, Rule } from './drawer-parts';

const BUG_MAILTO = 'mailto:toiquantri@gmail.com?subject=substrata%20bug%20report';
const GUIDE_DEFAULTS: GuidesPref = {
	rulers: false,
	guides: true,
	grid: false,
	snap: true,
};
const EDGES = ['top', 'bottom', 'left', 'right'] as const;
const NOTATIONS = COLOUR_NOTATIONS.map((n) => n.label);
const DATE = new Intl.DateTimeFormat(undefined, {
	dateStyle: 'medium',
	timeStyle: 'short',
});

function countLayers(layers: Layer[]): number {
	return layers.reduce(
		(n, l) =>
			n +
			1 +
			(l.kind === 'group' ? countLayers(l.children) : 0),
		0,
	);
}

export default class SettingsPage extends Component<{
	Args: { phone: boolean };
}> {
	@service declare theme: ThemeService;
	@service declare router: RouterService;
	@service('colour-notation') declare notation: ColourNotationService;

	doc = new TrackedExternal(subscribe, () => ({
		doc: getSnapshot(),
		undo: canUndo(),
		redo: canRedo(),
	}));
	guides = new TrackedExternal(subscribeGuides, getGuides);
	persist = new TrackedExternal(
		subscribePersistence,
		getPersistenceEnabled,
	);

	@tracked compact = false;
	@tracked asking = false;
	@tracked thumbnail: string | null = null;

	willDestroy() {
		super.willDestroy();
		this.doc.unsubscribe();
		this.guides.unsubscribe();
		this.persist.unsubscribe();
	}

	get current() {
		return this.doc.current.doc;
	}

	get name() {
		return this.current?.name ?? '';
	}

	get layerCount() {
		return String(countLayers(this.current?.layers ?? []));
	}

	get created() {
		return this.current ? DATE.format(this.current.createdAt) : '—';
	}

	get modified() {
		return this.current ? DATE.format(this.current.updatedAt) : '—';
	}

	get size() {
		const ab = this.current?.artboard;
		return ab ? `${ab.width} × ${ab.height} px` : '—';
	}

	get resolution() {
		return this.current?.artboard.resolution ?? 72;
	}

	get background() {
		return this.current?.artboard.background ?? null;
	}

	get transparent() {
		return this.current !== null && this.background === null;
	}

	get wellStyle() {
		return htmlSafe(
			`--sub-pg-well: ${this.background ?? 'transparent'}`,
		);
	}

	get appearance() {
		return this.theme.dark ? 1 : 0;
	}

	get handIndex() {
		return pageState.hand === 'left' ? 0 : 1;
	}

	get edgeIndex() {
		const edge = editorUi.settingsEdge;
		if (edge === 'top' || edge === 'bottom')
			return EDGES.indexOf(edge);
		const left = pageState.hand === 'left' ? 'trailing' : 'leading';
		return edge === left ? 2 : 3;
	}

	get notationIndex() {
		return COLOUR_NOTATIONS.findIndex(
			(n) => n.id === this.notation.notation,
		);
	}

	get status() {
		if (this.persist.current) return 'Đã lưu trong trình duyệt';
		if (this.doc.current.undo) return 'Chưa lưu';
		return 'Đã tắt lưu trữ';
	}

	get noSelectable() {
		return (
			!this.current ||
			selectableLeafIds(this.current.layers).length === 0
		);
	}

	close = () => {
		editorUi.pageOpen = false;
	};

	applyLayout = modifier(
		(el: HTMLElement, [hand, help]: [Hand, boolean]) => {
			const root = el.closest<HTMLElement>('.sub-ed');
			if (!root) return;
			const flips =
				!!root.dataset['hand'] &&
				root.dataset['hand'] !== hand;
			root.dataset['hand'] = hand;
			root.dataset['help'] = help ? 'on' : 'off';
			if (flips) requestAnimationFrame(() => viewport.fit());
		},
	);

	noteCompact = (scroller: HTMLElement) => {
		this.compact = !!scroller
			.closest('.sub-ed')
			?.classList.contains('is-compact');
	};

	leave = () => void this.router.transitionTo('index');

	openGallery = () => editorUi.openGallery('projects');

	openExport = () => {
		editorUi.exportOpen = true;
	};

	save = () => void saveScene();
	open = () => void openScene();
	doRedo = () => redo();

	commitName = (event: Event) => {
		const input = event.target as HTMLInputElement;
		const typed = input.value.trim();
		if (!typed || typed === this.name.trim()) {
			input.value = this.name;
			return;
		}
		update((doc) => ({ ...doc, name: typed }));
	};

	openCanvasSize = (event: Event) => {
		pageState.anchor = event.currentTarget as HTMLElement;
		openModal('canvas-size');
	};

	setResolution = (resolution: number) => setArtboard({ resolution });

	setTransparent = (on: boolean) =>
		setArtboard({ background: on ? null : '#ffffff' });

	pickBackground = () => {
		editorUi.openRingFor({
			hex: this.background ?? '#ffffff',
			alpha: 1,
			send: (hex) => setArtboard({ background: hex }),
		});
	};

	setAppearance = (index: number) => {
		if ((index === 1) !== this.theme.dark) this.theme.toggle();
	};

	setHand = (index: number) => {
		const edge = this.edgeIndex;
		pageState.setHand(index === 0 ? 'left' : 'right');
		this.setEdge(edge);
	};

	setEdge = (index: number) => {
		const side = EDGES[index] ?? 'bottom';
		const left: EditorEdge =
			pageState.hand === 'left' ? 'trailing' : 'leading';
		const right: EditorEdge =
			left === 'leading' ? 'trailing' : 'leading';
		editorUi.setSettingsEdge(
			side === 'left'
				? left
				: side === 'right'
					? right
					: side,
		);
	};

	setNotation = (index: number) => {
		const n = COLOUR_NOTATIONS[index];
		if (n) this.notation.setNotation(n.id);
	};

	toggle = (key: keyof GuidesPref) => toggleGuide(key);

	setPersist = (on: boolean) => {
		setPersistenceEnabled(on);
		toast(on ? 'saved' : 'storage-off');
	};

	selectAll = () => {
		if (this.current)
			setSelection(selectableLeafIds(this.current.layers));
	};

	zoomOut = () => viewport.zoomOut();
	zoomIn = () => viewport.zoomIn();
	actualSize = () => viewport.setZoom(1);
	fit = () => {
		viewport.fit();
		toast('canvas-fit');
	};

	ask = (on: boolean) => {
		this.asking = on;
	};

	reset = () => {
		this.asking = false;
		pageState.setHand('right');
		pageState.setHelpButton(true);
		editorUi.setSettingsEdge('bottom');
		const g = getGuides();
		for (const key of Object.keys(
			GUIDE_DEFAULTS,
		) as (keyof GuidesPref)[])
			if (g[key] !== GUIDE_DEFAULTS[key]) toggleGuide(key);
	};

	openShortcuts = () => openModal('shortcuts');
	openAboutHackvn = () => openModal('about-hackvn');

	<template>
		<span
			hidden
			{{this.applyLayout pageState.hand pageState.helpButton}}
		></span>
		{{#if editorUi.pageOpen}}
			<section
				class="sub-pg-drawer is-settings
					{{if @phone 'is-phone'}}"
				aria-label="Cài đặt"
			>
				<PanelHeader
					@title="Cài đặt"
					@onClose={{this.close}}
				>
					<Cell
						class="sub-pg-back"
						@label="Quay lại HACK.vn"
						@text="Quay lại HACK.vn"
						@icon="arrow-left"
						@onClick={{this.leave}}
					/>
				</PanelHeader>
				<div
					class="sub-pg-scroller"
					{{flow this.noteCompact}}
				>
					<div
						class="sub-pg-actions"
						data-section="actions"
					>
						{{#if this.compact}}
							<Cells
								class="sub-pg-redo"
							>
								<Cell
									@label="Làm lại"
									@icon="redo-2"
									@text="Làm lại"
									@disabled={{if
										this.doc.current.redo
										false
										true
									}}
									@onClick={{this.doRedo}}
								/>
							</Cells>
						{{/if}}
						<ActionTile
							@title="Thư viện"
							@onClick={{this.openGallery}}
						>
							<ThumbnailArt
								@kind="fan"
							/>
						</ActionTile>
						<ActionTile
							@title="Xuất tệp"
							@onClick={{this.openExport}}
						>
							<span
								class="sub-pg-reels"
							>
								{{#each
									REELS
									as |label|
								}}
									<span
									>{{label}}</span>
								{{/each}}
							</span>
						</ActionTile>
						<div class="sub-pg-tile-pair">
							<ActionTile
								@title="Lưu"
								@onClick={{this.save}}
							>
								<ThumbnailArt
									@kind="pages"
								/>
							</ActionTile>
							<ActionTile
								@title="Lưu mẫu"
								@onClick={{saveTemplate}}
							>
								<IconSvg
									@name="layout-template"
								/>
							</ActionTile>
						</div>
					</div>

					<Rule @icon="file" />
					<div
						class="sub-pg-block"
						data-section="project"
					>
						<CanonHeading
							@text="Dự án này"
						/>
						<CanonRow
							@title="Tên"
							@form="flush"
							as |id|
						>
							<CanonTextCell
								@value={{this.name}}
								@placeholder="Cảnh chưa đặt tên"
								aria-labelledby={{id}}
								{{on
									"change"
									this.commitName
								}}
							/>
						</CanonRow>
						<CanonRow @title="Số lớp">
							<span
								class="sub-pg-value"
							>{{this.layerCount}}</span>
						</CanonRow>
						<CanonRow @title="Ngày tạo">
							<span
								class="sub-pg-value"
							>{{this.created}}</span>
						</CanonRow>
						<CanonRow @title="Cập nhật">
							<span
								class="sub-pg-value"
							>{{this.modified}}</span>
						</CanonRow>
					</div>
					<div
						class="sub-pg-block is-continued"
						data-section="canvas"
					>
						<CanonHeading @text="Bảng vẽ" />
						<CanonRow
							@title="Kích thước bảng vẽ"
							@form="flush"
						>
							<button
								type="button"
								class="sub-pg-link-cell"
								aria-label="Kích thước bảng vẽ"
								{{on
									"click"
									this.openCanvasSize
								}}
							>{{this.size}}<IconSvg
									@name="chevron-right"
								/></button>
						</CanonRow>
						<CanonRow
							@title="Độ phân giải"
							@form="flush"
							as |id|
						>
							<CanonNumberField
								@value={{this.resolution}}
								@min={{1}}
								@max={{10000}}
								@unit="ppi"
								@labelledBy={{id}}
								@onChange={{this.setResolution}}
							/>
						</CanonRow>
						<CanonRow
							@title="Hệ màu"
						>
							<span
								class="sub-pg-value"
							>sRGB, 8-bit</span>
						</CanonRow>
					</div>
					<div
						class="sub-pg-block is-continued"
						data-section="surface"
					>
						<CanonHeading @text="Bề mặt" />
						<CanonRow
							@title="Trong suốt"
							as |id|
						>
							<CanonSwitch
								@on={{this.transparent}}
								@onChange={{this.setTransparent}}
								aria-labelledby={{id}}
							/>
						</CanonRow>
						<CanonRow
							@title="Nền"
							@form="flush"
							class={{if
								this.transparent
								"sub-pg-dim"
							}}
						>
							<button
								type="button"
								class="sub-pg-well"
								style={{this.wellStyle}}
								aria-label="Nền"
								disabled={{this.transparent}}
								{{on
									"click"
									this.pickBackground
								}}
							><span
									class="sub-pg-well-swatch"
								></span><span
									class="sub-pg-well-hex"
								>{{if
										this.background
										this.background
										"—"
									}}</span></button>
						</CanonRow>
					</div>

					<Rule @icon="settings" />
					<div
						class="sub-pg-block"
						data-section="general"
					>
						<CanonHeading @text="Chung" />
						<CanonRow
							@title="Giao diện"
							@form="stacked"
						>
							<CanonSegmented
								@items={{APPEARANCES}}
								@selected={{this.appearance}}
								@onChange={{this.setAppearance}}
							/>
						</CanonRow>
						<CanonRow
							@title="Định dạng màu"
							@form="flush"
							as |id|
						>
							<CanonMenuCell
								@items={{NOTATIONS}}
								@selected={{this.notationIndex}}
								@labelledBy={{id}}
								@onChange={{this.setNotation}}
							/>
						</CanonRow>
						<CanonRow
							@title="Nút trợ giúp"
							as |id|
						>
							<CanonSwitch
								@on={{pageState.helpButton}}
								@onChange={{pageState.setHelpButton}}
								aria-labelledby={{id}}
							/>
						</CanonRow>
						<CanonRow
							@title="Tay thuận"
							@form="stacked"
						>
							<CanonSegmented
								@items={{HANDS}}
								@selected={{this.handIndex}}
								@onChange={{this.setHand}}
							/>
						</CanonRow>
						<CanonRow
							@title="Vị trí bảng công cụ"
							@form="stacked"
						>
							<CanonSegmented
								@items={{SIDES}}
								@selected={{this.edgeIndex}}
								@onChange={{this.setEdge}}
							/>
						</CanonRow>
					</div>

					<Rule @icon="image" />
					<div
						class="sub-pg-block"
						data-section="editing"
					>
						<CanonHeading @text="Chỉnh sửa" />
						<CanonRow
							@title="Bám dính"
							as |id|
						>
							<CanonSwitch
								@on={{this.guides.current.snap}}
								@onChange={{fn
									this.toggle
									"snap"
								}}
								aria-labelledby={{id}}
							/>
						</CanonRow>
						<CanonRow @title="Lưới" as |id|>
							<CanonSwitch
								@on={{this.guides.current.grid}}
								@onChange={{fn
									this.toggle
									"grid"
								}}
								aria-labelledby={{id}}
							/>
						</CanonRow>
						<CanonRow
							@title="Đường căn chỉnh"
							as |id|
						>
							<CanonSwitch
								@on={{this.guides.current.guides}}
								@onChange={{fn
									this.toggle
									"guides"
								}}
								aria-labelledby={{id}}
							/>
						</CanonRow>
						<CanonRow
							@title="Thước"
							as |id|
						>
							<CanonSwitch
								@on={{this.guides.current.rulers}}
								@onChange={{fn
									this.toggle
									"rulers"
								}}
								aria-labelledby={{id}}
							/>
						</CanonRow>
						<CanonRow
							@title="Thu phóng"
							@form="stacked"
						>
							<CanonGrid
								class="sub-pg-zoom"
							>
								<CanonButton
									@kind="cell"
									@label="Thu nhỏ"
									@icon={{component
										IconSvg
										name="minus"
									}}
									@onClick={{this.zoomOut}}
								/>
								<CanonButton
									@kind="cell"
									@text="Vừa khung"
									@onClick={{this.fit}}
								/>
								<CanonButton
									@kind="cell"
									@text="100 %"
									@onClick={{this.actualSize}}
								/>
								<CanonButton
									@kind="cell"
									@label="Phóng to"
									@icon={{component
										IconSvg
										name="plus"
									}}
									@onClick={{this.zoomIn}}
								/>
							</CanonGrid>
						</CanonRow>
						<CanonButton
							class="sub-pg-row-button"
							@kind="cell"
							@text="Chọn tất cả"
							@icon={{component
								IconSvg
								name="box-select"
							}}
							@disabled={{this.noSelectable}}
							@onClick={{this.selectAll}}
						/>
					</div>

					<Rule @icon="hard-drive" />
					<div
						class="sub-pg-block"
						data-section="storage"
					>
						<CanonHeading @text="Lưu trữ" />
						<CanonRow
							@title="Lưu trong trình duyệt này"
							as |id|
						>
							<CanonSwitch
								@on={{this.persist.current}}
								@onChange={{this.setPersist}}
								aria-labelledby={{id}}
							/>
						</CanonRow>
						<CanonRow @title="Trạng thái">
							<span
								class="sub-pg-value"
							>{{this.status}}</span>
						</CanonRow>
						<CanonGrid class="sub-pg-files">
							<CanonButton
								@kind="cell"
								@text="Mở…"
								@icon={{component
									IconSvg
									name="folder-open"
								}}
								@onClick={{this.open}}
							/>
							<CanonButton
								@kind="cell"
								@text="Lưu"
								@icon={{component
									IconSvg
									name="download"
								}}
								@onClick={{this.save}}
							/>
						</CanonGrid>
					</div>

					<Rule @icon="rotate-ccw" />
					<div
						class="sub-pg-block"
						data-section="reset"
					>
						<CanonHeading
							@text="Đặt lại cài đặt"
						/>
						{{#if this.asking}}
							<CanonGrid
								class="sub-pg-confirm"
							>
								<CanonButton
									@kind="cell"
									@text="Hủy"
									@onClick={{fn
										this.ask
										false
									}}
								/>
								<CanonButton
									@kind="primary"
									@text="Xác nhận"
									@icon={{component
										IconSvg
										name="check"
									}}
									@onClick={{this.reset}}
								/>
							</CanonGrid>
						{{else}}
							<CanonButton
								class="sub-pg-row-button"
								@kind="cell"
								@text="Đặt lại"
								@icon={{component
									IconSvg
									name="rotate-ccw"
								}}
								@onClick={{fn
									this.ask
									true
								}}
							/>
						{{/if}}
					</div>

					<Rule @icon="info" />
					<div
						class="sub-pg-block"
						data-section="about"
					>
						<CanonHeading @text="Giới thiệu" />
						<CanonRow @title="Phiên bản">
							<span
								class="sub-pg-value"
							>beta</span>
						</CanonRow>
						<p class="sub-pg-statement">
							Trình chỉnh sửa ảnh trên trình duyệt,
							dễ dùng và được xây dựng trên Fabric.js.
						</p>
						<button
							type="button"
							class="sub-pg-link"
							{{on
								"click"
								this.openShortcuts
							}}
						>Phím tắt<IconSvg
								@name="chevron-right"
							/></button>
						<button
							type="button"
							class="sub-pg-link"
							{{on
								"click"
								this.openAboutHackvn
							}}
						>Giới thiệu HACK.vn<IconSvg
								@name="chevron-right"
							/></button>
						<a
							class="sub-pg-link"
							href={{BUG_MAILTO}}
						>Góp ý<IconSvg
								@name="message-square-plus"
							/></a>
						<LinkTo
							@route="index"
							class="sub-pg-link"
						>Quay lại HACK.vn<IconSvg
								@name="arrow-left"
							/></LinkTo>
					</div>
				</div>
			</section>
		{{/if}}
	</template>
}

const APPEARANCES = ['Sáng', 'Tối'];
const HANDS = ['Trái', 'Phải'];
const SIDES = ['Trên', 'Dưới', 'Trái', 'Phải'];
const REELS = [0, 1, 2].flatMap((reel) =>
	[0, 1, 2].map(
		(row) =>
			EXPORT_FORMATS[(reel + row) % EXPORT_FORMATS.length]!
				.label,
	),
);

