import Component from '@glimmer/component';
import { fn } from '@ember/helper';
import { clamp } from 'hackvncanon/lib/number';
import CanonButton from 'hackvncanon/components/canon-button';
import CanonNumberField from 'hackvncanon/components/canon-number-field';
import CanonHeading from 'hackvncanon/components/canon-heading';
import CanonRow from 'hackvncanon/components/canon-row';
import CanonRows from 'hackvncanon/components/canon-rows';
import CanonSwitch from 'hackvncanon/components/canon-switch';
import PaperPopover from 'hack-vn/components/tools/paper-sizes/popover';
import ToolPanel, { Choice } from 'hack-vn/components/errata/tool-panel';
import {
	MM_TO_POINTS,
	customSizeId,
	matchPaperSize,
	paperSizeFor,
} from 'hack-vn/lib/paper-sizes';
import {
	sectionBreak,
	setSection,
} from 'hack-vn/lib/errata/write/editor';
import { DEFAULT_GUTTER } from 'hack-vn/lib/errata/write/layout';
import {
	maxMargin,
	sectionIndex,
	sectionStart,
	sectionSetup,
	withSectionSetup,
} from 'hack-vn/lib/errata/write/model';
import { writeStore } from 'hack-vn/lib/errata/write/store';
import type { Setup } from 'hack-vn/lib/errata/write/types';
import {
	closePanel,
	focusEditor,
	isPanel,
	writePanel,
} from 'hack-vn/lib/errata/write/view';
import { TrackedExternal } from 'hack-vn/lib/tracked-external';

type Side = keyof Setup['margins'];

export const PAPER_MIN = 50;
export const PAPER_MAX = 1200;

const ORIENTATIONS = [
	{ value: 'portrait', label: 'Dọc' },
	{ value: 'landscape', label: 'Ngang' },
] as const;

const VALIGNS = [
	{ value: 'top', label: 'Trên' },
	{ value: 'centre', label: 'Giữa' },
	{ value: 'bottom', label: 'Dưới' },
] as const;

const COLUMNS = [1, 2, 3].map((value) => ({ value }));

const LANGS = [
	{ value: 'en', label: 'EN' },
	{ value: 'de', label: 'DE' },
] as const;

const MARGINS: { side: Side; title: string }[] = [
	{ side: 'top', title: 'Trên' },
	{ side: 'bottom', title: 'Dưới' },
	{ side: 'left', title: 'Trái' },
	{ side: 'right', title: 'Phải' },
];

const mm = (pt: number) => Math.round((pt / MM_TO_POINTS) * 10) / 10;

export default class SetupPanel extends Component {
	state = new TrackedExternal(writeStore.subscribe, writeStore.get);
	open = new TrackedExternal(writePanel.subscribe, isPanel('setup'));

	willDestroy() {
		super.willDestroy();
		this.state.unsubscribe();
		this.open.unsubscribe();
	}

	get start(): number {
		const s = this.state.current;
		return s ? sectionStart(s.doc, s.sel.focus.block) : -1;
	}

	get setup(): Setup | null {
		const s = this.state.current;
		return s ? sectionSetup(s.doc, s.sel.focus.block) : null;
	}

	get title() {
		const s = this.state.current;
		if (!s || !s.doc.blocks.some((b) => b.kind === 'section'))
			return 'Tài liệu';
		return `Phần ${sectionIndex(s.doc, s.sel.focus.block) + 1}`;
	}

	get docSetup(): Setup | null {
		return this.state.current?.doc.setup ?? null;
	}

	get paperId() {
		const s = this.setup;
		if (!s) return undefined;
		return (
			matchPaperSize(s.width, s.height) ??
			customSizeId(
				mm(Math.min(s.width, s.height)),
				mm(Math.max(s.width, s.height)),
			)
		);
	}

	get orientation() {
		const s = this.setup;
		return s && s.width > s.height ? 'landscape' : 'portrait';
	}

	get columns() {
		return this.setup?.columns ?? 1;
	}

	get multiColumn() {
		return this.columns > 1;
	}

	get gutter() {
		return mm(this.setup?.gutter ?? DEFAULT_GUTTER);
	}

	get lang() {
		return this.docSetup?.lang ?? 'en';
	}

	margin = (side: Side) =>
		this.setup ? mm(this.setup.margins[side]) : 0;

	commit(start: number, setup: Setup) {
		const s = writeStore.get();
		if (!s) return;
		writeStore.commit(
			{
				doc: withSectionSetup(s.doc, start, setup),
				sel: s.sel,
			},
			'other',
		);
	}

	update = setSection;

	updateDoc(next: Partial<Setup>) {
		const setup = this.docSetup;
		if (setup) this.commit(-1, { ...setup, ...next });
	}

	pickPaper = (id: string) => {
		const p = paperSizeFor(id, PAPER_MIN, PAPER_MAX);
		if (!p) return;
		const a = p.widthMm * MM_TO_POINTS;
		const b = p.heightMm * MM_TO_POINTS;
		const land = this.orientation === 'landscape';
		this.update({
			width: land ? Math.max(a, b) : Math.min(a, b),
			height: land ? Math.min(a, b) : Math.max(a, b),
		});
	};

	pickOrientation = (value: 'portrait' | 'landscape') => {
		const s = this.setup;
		if (!s || value === this.orientation) return;
		this.update({ width: s.height, height: s.width });
	};

	setMargin = (side: Side, value: number) => {
		const s = this.setup;
		if (!s) return;
		const pt = clamp(value * MM_TO_POINTS, 0, maxMargin(s, side));
		this.update({ margins: { ...s.margins, [side]: pt } });
	};

	get valign() {
		return this.setup?.valign ?? 'top';
	}

	setValign = (valign: 'top' | 'centre' | 'bottom') =>
		this.update({ valign: valign === 'top' ? undefined : valign });

	setColumns = (columns: number) =>
		this.update({ columns: columns > 1 ? columns : undefined });

	setGutter = (value: number) =>
		this.update({ gutter: Math.max(0, value) * MM_TO_POINTS });

	setLang = (lang: 'en' | 'de') => this.updateDoc({ lang });

	setHyphenate = (hyphenate: boolean) => this.updateDoc({ hyphenate });

	addSection = () => {
		sectionBreak();
		focusEditor();
	};

	<template>
		<ToolPanel
			@open={{this.open.current}}
			@mode="write-setup"
			@label={{this.title}}
			@onCancel={{closePanel}}
			@cancelLabel="Xong"
		>
			<CanonRows class="err-write-setup-col">
				<CanonHeading @text="Khổ giấy" />
				<PaperPopover
					@min={{PAPER_MIN}}
					@max={{PAPER_MAX}}
					@value={{this.paperId}}
					@label="Khổ giấy"
					@placement="top-start"
					@onPick={{this.pickPaper}}
				/>
				<Choice
					@label="Hướng giấy"
					@options={{ORIENTATIONS}}
					@value={{this.orientation}}
					@onChange={{this.pickOrientation}}
					@columns={{2}}
				/>
				<Choice
					@label="Căn dọc"
					@options={{VALIGNS}}
					@value={{this.valign}}
					@onChange={{this.setValign}}
					@columns={{3}}
					data-setup="valign"
				/>
				<Choice
					@label="Cột"
					@options={{COLUMNS}}
					@value={{this.columns}}
					@onChange={{this.setColumns}}
					@columns={{3}}
					data-setup="columns"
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
			</CanonRows>
			<CanonRows class="err-write-setup-col">
				<CanonHeading @text="Lề" />
				{{#each MARGINS as |m|}}
					<CanonRow
						@title={{m.title}}
						@form="flush"
						as |id|
					>
						<CanonNumberField
							@value={{this.margin
								m.side
							}}
							@min={{0}}
							@max={{200}}
							@unit="mm"
							@labelledBy={{id}}
							@onChange={{fn
								this.setMargin
								m.side
							}}
						/>
					</CanonRow>
				{{/each}}
			</CanonRows>
			<CanonRows class="err-write-setup-col">
				<CanonHeading @text="Văn bản" />
				<Choice
					@label="Ngôn ngữ"
					@options={{LANGS}}
					@value={{this.lang}}
					@onChange={{this.setLang}}
					@columns={{2}}
					data-setup="lang"
				/>
				<CanonRow @title="Ngắt từ" as |id|>
					<CanonSwitch
						aria-labelledby={{id}}
						@on={{this.docSetup.hyphenate}}
						@onChange={{this.setHyphenate}}
						data-setup="hyphenate"
					/>
				</CanonRow>
				<CanonButton
					@text="Ngắt phần"
					@kind="segment"
					@onClick={{this.addSection}}
					data-setup="section-break"
				/>
			</CanonRows>
		</ToolPanel>
	</template>
}

