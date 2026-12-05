import Component from '@glimmer/component';
import { cached } from '@glimmer/tracking';
import { fn } from '@ember/helper';
import CanonNumberField from 'hackvncanon/components/canon-number-field';
import CanonRow from 'hackvncanon/components/canon-row';
import CanonRows from 'hackvncanon/components/canon-rows';
import CanonSegmented from 'hackvncanon/components/canon-segmented';
import CanonSwitch from 'hackvncanon/components/canon-switch';
import { Cell, Cells } from 'hack-vn/components/substrata/editor/cells';
import {
	MenuCell,
	PopoverCell,
	menuIcon,
	type BarMenuEntry,
	type CanonPlacement,
} from 'hack-vn/components/substrata/editor/tool-bar/bar-cells';
import {
	ALIGNS,
	DISTRIBUTES,
	arrange,
	canArrange,
	isLit,
	type ArrangeAction,
} from 'hack-vn/lib/substrata/arrange-ops';
import { getSnapshot, subscribe } from 'hack-vn/lib/substrata/doc-store';
import { editorUi } from 'hack-vn/lib/substrata/editor-ui';
import {
	getGuides,
	subscribeGuides,
	toggleGuide,
} from 'hack-vn/lib/substrata/guides-pref';
import {
	groupLayers,
	ungroupLayer,
} from 'hack-vn/lib/substrata/layer-ops';
import {
	findLayer,
	siblingListOf,
} from 'hack-vn/lib/substrata/layer-tree';
import {
	getSelectedLayerIds,
	subscribeSelection,
} from 'hack-vn/lib/substrata/selection';
import {
	getToolSettings,
	setTransformAsGroup,
	subscribeToolSettings,
	updateToolSettings,
} from 'hack-vn/lib/substrata/tool-settings';
import { viewport } from 'hack-vn/lib/substrata/viewport';
import { TrackedExternal } from 'hack-vn/lib/tracked-external';

interface Signature {
	Args: {
		axis: 'row' | 'column';
		placement: CanonPlacement;
		compact: boolean;
	};
}

export const ACTIONS: Record<ArrangeAction, { title: string; icon: string }> = {
	alignLeft: { title: 'Căn trái', icon: 'align-start-vertical' },
	alignCentre: { title: 'Căn giữa', icon: 'align-center-vertical' },
	alignRight: { title: 'Căn phải', icon: 'align-end-vertical' },
	alignTop: { title: 'Căn trên', icon: 'align-start-horizontal' },
	alignMiddle: {
		title: 'Căn giữa theo chiều dọc',
		icon: 'align-center-horizontal',
	},
	alignBottom: { title: 'Căn dưới', icon: 'align-end-horizontal' },
	distributeHorizontally: {
		title: 'Phân bố theo chiều ngang',
		icon: 'align-horizontal-distribute-center',
	},
	distributeVertically: {
		title: 'Phân bố theo chiều dọc',
		icon: 'align-vertical-distribute-center',
	},
	rotateLeft: { title: 'Xoay trái', icon: 'rotate-ccw' },
	rotateRight: { title: 'Xoay phải', icon: 'rotate-cw' },
	flipHorizontal: { title: 'Lật ngang', icon: 'flip-horizontal-2' },
	flipVertical: { title: 'Lật dọc', icon: 'flip-vertical-2' },
};

const TURN_CELLS = (
	['rotateLeft', 'rotateRight', 'flipHorizontal', 'flipVertical'] as const
).map((id) => ({ id, ...ACTIONS[id] }));

const TRANSFORM_MODES = ['Nhóm', 'Tách'];

export default class MoveCells extends Component<Signature> {
	doc = new TrackedExternal(subscribe, getSnapshot);
	ids = new TrackedExternal(subscribeSelection, getSelectedLayerIds);
	guides = new TrackedExternal(subscribeGuides, getGuides);
	ts = new TrackedExternal(subscribeToolSettings, getToolSettings);

	willDestroy() {
		super.willDestroy();
		this.doc.unsubscribe();
		this.ids.unsubscribe();
		this.guides.unsubscribe();
		this.ts.unsubscribe();
	}

	@cached
	get layer() {
		const doc = this.doc.current;
		const ids = this.ids.current;
		if (!doc || !ids.length) return null;
		if (!canArrange('rotateLeft', doc, ids)) return null;
		const primary = findLayer(doc.layers, ids.at(-1)!);
		const list = siblingListOf(doc.layers, ids[0]!);
		const same =
			!!list &&
			ids.every((id) => list.some((l) => l.id === id));
		return {
			canGroup: ids.length >= 2 && same,
			canUngroup:
				ids.length === 1 && primary?.kind === 'group',
			canDevelop:
				ids.length === 1 && primary?.kind === 'raster',
			doc,
			ids,
		};
	}

	named = (text: string) => (this.args.compact ? undefined : text);

	get showView() {
		return !(this.args.compact && this.layer);
	}

	get alignItems(): BarMenuEntry[] {
		const l = this.layer;
		const item = (id: ArrangeAction) => ({
			title: ACTIONS[id].title,
			icon: menuIcon(ACTIONS[id].icon),
			disabled: !l || !canArrange(id, l.doc, l.ids),
			run: () => arrange(id),
		});
		return [
			...ALIGNS.map(item),
			{ kind: 'separator' },
			...DISTRIBUTES.map(item),
		];
	}

	lit = (id: ArrangeAction) => {
		const l = this.layer;
		return !!l && isLit(id, l.doc, l.ids);
	};

	pressed = (id: ArrangeAction) =>
		id.startsWith('flip') ? String(this.lit(id)) : undefined;

	fit = () => viewport.fit();
	actual = () => viewport.setZoom(1);
	develop = () => {
		editorUi.developOpen = true;
	};
	group = () => groupLayers(getSelectedLayerIds());
	ungroup = () => {
		const id = getSelectedLayerIds()[0];
		if (id) ungroupLayer(id);
	};
	turn = (id: ArrangeAction) => arrange(id);

	get mode() {
		return this.ts.current.transformAsGroup ? 0 : 1;
	}

	setMode = (i: number) => setTransformAsGroup(i === 0);
	setSnap = () => toggleGuide('snap');
	setGrid = () => toggleGuide('grid');
	setNudge = (n: number) =>
		updateToolSettings('move', {
			nudge: Math.min(100, Math.max(1, n)),
		});

	<template>
		{{#if this.showView}}
			<Cells @axis={{@axis}} @small={{true}}>
				<Cell
					@label="Vừa khung"
					@text="Vừa khung"
					@onClick={{this.fit}}
				/>
				<Cell
					@label="100 %"
					@text="100 %"
					@onClick={{this.actual}}
				/>
			</Cells>
		{{/if}}
		{{#if this.layer}}
			<Cells @axis={{@axis}} @small={{true}}>
				{{#if this.layer.canDevelop}}
					<Cell
						@label="Chỉnh ảnh"
						@text={{this.named "Chỉnh ảnh"}}
						@icon="aperture"
						@onClick={{this.develop}}
					/>
				{{/if}}
				{{#if this.layer.canUngroup}}
					<Cell
						@label="Tách nhóm"
						@text={{this.named "Tách nhóm"}}
						@icon="ungroup"
						@onClick={{this.ungroup}}
					/>
				{{else}}
					<Cell
						@label="Nhóm"
						@text={{this.named "Nhóm"}}
						@icon="group"
						@disabled={{if
							this.layer.canGroup
							false
							true
						}}
						@onClick={{this.group}}
					/>
				{{/if}}
				{{#each TURN_CELLS as |t|}}
					<Cell
						@label={{t.title}}
						@icon={{t.icon}}
						@selected={{this.lit t.id}}
						aria-pressed={{this.pressed
							t.id
						}}
						@onClick={{fn this.turn t.id}}
					/>
				{{/each}}
				<MenuCell
					@label="Căn chỉnh"
					@icon="align-start-vertical"
					@items={{this.alignItems}}
					@placement={{@placement}}
				/>
			</Cells>
		{{/if}}
		<Cells @axis={{@axis}} @small={{true}}>
			<PopoverCell
				@label="Tùy chọn"
				@icon="settings-2"
				@placement={{@placement}}
			>
				<CanonRows>
					<CanonRow
						@title="Biến đổi"
						@form="flush"
						as |id|
					>
						<CanonSegmented
							@items={{TRANSFORM_MODES}}
							@selected={{this.mode}}
							@onChange={{this.setMode}}
							aria-labelledby={{id}}
						/>
					</CanonRow>
					<CanonRow @title="Bám dính" as |id|>
						<CanonSwitch
							@on={{this.guides.current.snap}}
							@onChange={{this.setSnap}}
							aria-labelledby={{id}}
						/>
					</CanonRow>
					<CanonRow @title="Lưới" as |id|>
						<CanonSwitch
							@on={{this.guides.current.grid}}
							@onChange={{this.setGrid}}
							aria-labelledby={{id}}
						/>
					</CanonRow>
					<CanonRow
						@title="Dịch chuyển"
						@form="flush"
						as |id|
					>
						<CanonNumberField
							@value={{this.ts.current.move.nudge}}
							@min={{1}}
							@max={{100}}
							@unit="px"
							@labelledBy={{id}}
							@onChange={{this.setNudge}}
						/>
					</CanonRow>
				</CanonRows>
			</PopoverCell>
		</Cells>
	</template>
}

