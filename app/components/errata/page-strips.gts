import Component from '@glimmer/component';
import { cached } from '@glimmer/tracking';
import { fn } from '@ember/helper';
import { on } from '@ember/modifier';
import { modifier } from 'ember-modifier';
import CanonButton from 'hackvncanon/components/canon-button';
import CanonGrid from 'hackvncanon/components/canon-grid';
import { IconSvg } from 'hack-vn/components/icon';
import ToolPanel, {
	Field,
	PageScope,
	PageScopeState,
} from 'hack-vn/components/errata/tool-panel';
import {
	duplicateAfter,
	flipPages,
	insertBlackAfter,
	insertBlankAfter,
	insertPageAfter,
	insertTextPageAfter,
	rotatePages,
	updatePages,
} from 'hack-vn/lib/errata/page-ops';
import { imagePage } from 'hack-vn/lib/errata/source';
import {
	currentPage,
	getPageIndex,
	store,
	subscribePage,
} from 'hack-vn/lib/errata/store';
import { closeMode } from 'hack-vn/lib/errata/ui';
import { TrackedExternal } from 'hack-vn/lib/tracked-external';
import type { ErrataPage } from 'hack-vn/lib/errata/doc-model';
import './page-strips.css';

type Turn = (pages: readonly ErrataPage[], ids: Set<string>) => ErrataPage[];
type Insert = (pageId: string) => void;

interface Strip<T> {
	icon: string;
	text: string;
	run: T;
	label?: string;
}

const ROTATE: Strip<Turn>[] = [
	{
		label: 'Xoay trái',
		icon: 'rotate-ccw',
		text: 'Trái',
		run: (p, ids) => rotatePages(p, ids, -1),
	},
	{
		label: 'Xoay phải',
		icon: 'rotate-cw',
		text: 'Phải',
		run: (p, ids) => rotatePages(p, ids, 1),
	},
];

const FLIP: Strip<Turn>[] = [
	{
		label: 'Lật ngang',
		icon: 'flip-horizontal-2',
		text: 'Ngang',
		run: (p, ids) => flipPages(p, ids, 'horizontal'),
	},
	{
		label: 'Lật dọc',
		icon: 'flip-vertical-2',
		text: 'Dọc',
		run: (p, ids) => flipPages(p, ids, 'vertical'),
	},
];

interface Signature {
	Args: { open: boolean };
}

class Strips<T> extends Component<{
	Args: {
		strips: readonly Strip<T>[];
		onRun: (run: T) => void;
		disabled?: boolean;
		columns?: number;
	};
	Blocks: { default: [] };
}> {
	<template>
		<CanonGrid
			class="err-mode-seg err-strips"
			@columns={{@columns}}
		>
			{{#each @strips key="text" as |s|}}
				<CanonButton
					@kind="cell"
					@icon={{component IconSvg name=s.icon}}
					@text={{s.text}}
					@label={{s.label}}
					@disabled={{@disabled}}
					@onClick={{fn @onRun s.run}}
				/>
			{{/each}}
			{{yield}}
		</CanonGrid>
	</template>
}

export class RotatePanel extends Component<Signature> {
	doc = new TrackedExternal(store.subscribe, store.getSnapshot);
	pageIndex = new TrackedExternal(subscribePage, getPageIndex);
	pages = new PageScopeState('current');

	willDestroy() {
		super.willDestroy();
		this.doc.unsubscribe();
		this.pageIndex.unsubscribe();
	}

	@cached
	get indices(): number[] | null {
		return this.pages.indices(
			this.doc.current?.pages.length ?? 0,
			this.pageIndex,
		);
	}

	get invalid() {
		return this.indices === null;
	}

	turn = (run: Turn) => {
		const pages = this.doc.current?.pages ?? [];
		const ids = new Set(
			(this.indices ?? []).flatMap((i) =>
				pages[i] ? [pages[i].id] : [],
			),
		);
		if (ids.size > 0) updatePages((p) => run(p, ids));
	};

	<template>
		<ToolPanel
			@open={{@open}}
			@mode="rotate"
			@icon="rotate-cw"
			@label="Xoay"
			@onCancel={{closeMode}}
			@cancelLabel="Đóng"
		>
			<Field @label="Xoay">
				<Strips
					@strips={{ROTATE}}
					@disabled={{this.invalid}}
					@onRun={{this.turn}}
				/>
			</Field>
			<Field @label="Lật">
				<Strips
					@strips={{FLIP}}
					@disabled={{this.invalid}}
					@onRun={{this.turn}}
				/>
			</Field>
			<PageScope
				@state={{this.pages}}
				@invalid={{this.invalid}}
			/>
		</ToolPanel>
	</template>
}

const INSERTS: Strip<Insert>[] = [
	{ icon: 'file-plus', text: 'Trống', run: insertBlankAfter },
	{ icon: 'copy', text: 'Nhân bản', run: duplicateAfter },
	{ icon: 'square', text: 'Đen', run: insertBlackAfter },
	{
		icon: 'type',
		text: 'Văn bản',
		run: (id) => insertTextPageAfter(id, 'Tiêu đề'),
	},
];

export class InsertPanel extends Component<Signature> {
	#input: HTMLInputElement | null = null;

	insert = (run: Insert) => {
		const page = currentPage();
		if (page) run(page.id);
	};

	pickImage = () => this.#input?.click();

	bindInput = modifier((el: HTMLInputElement) => {
		this.#input = el;
	});

	onImage = async (event: Event) => {
		const input = event.target as HTMLInputElement;
		const file = input.files?.[0];
		input.value = '';
		if (!file) return;
		insertPageAfter(
			currentPage()?.id ?? null,
			await imagePage(file),
		);
	};

	<template>
		<ToolPanel
			@open={{@open}}
			@mode="insert"
			@icon="file-plus"
			@label="Chèn trang"
			@onCancel={{closeMode}}
			@cancelLabel="Đóng"
		>
			<Field @label="Trang">
				<Strips
					@strips={{INSERTS}}
					@columns={{3}}
					@onRun={{this.insert}}
				>
					<CanonButton
						@kind="cell"
						@icon={{component
							IconSvg
							name="file-image"
						}}
						@text="Hình ảnh"
						@onClick={{this.pickImage}}
					/>
				</Strips>
				<input
					type="file"
					accept="image/*"
					class="dt-sr-only"
					tabindex="-1"
					aria-label="Trang ảnh"
					{{this.bindInput}}
					{{on "change" this.onImage}}
				/>
			</Field>
		</ToolPanel>
	</template>
}

