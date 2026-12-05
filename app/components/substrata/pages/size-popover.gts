import Component from '@glimmer/component';
import { cached, tracked } from '@glimmer/tracking';
import { fn } from '@ember/helper';
import { guidFor } from '@ember/object/internals';
import { modifier } from 'ember-modifier';
import CanonEmptyRow from 'hackvncanon/components/canon-empty-row';
import CanonGrid from 'hackvncanon/components/canon-grid';
import CanonHeading from 'hackvncanon/components/canon-heading';
import CanonRows from 'hackvncanon/components/canon-rows';
import CanonTextCell from 'hackvncanon/components/canon-text-cell';
import { ChevronsUpDown } from 'hackvncanon/lib/control-icons';
import { attach, hide, isOpen, panelFor } from 'hackvncanon/lib/popover';
import 'hackvncanon/components/canon-menu-cell.css';
import 'hackvncanon/components/canon-popover.css';
import Cell from 'hack-vn/components/tools/paper-sizes/cell';
import 'hack-vn/components/tools/paper-sizes/popover.css';
import {
	findSizes,
	sizeFor,
	type CanvasSize,
} from 'hack-vn/lib/substrata/canvas-sizes';

interface Signature {
	Args: {
		width: number;
		height: number;
		picked?: string;
		onPick: (size: CanvasSize) => void;
	};
	Element: HTMLButtonElement;
}

const findPlaceholder = 'Tìm theo tên hoặc kích thước';
const SERIES_LABELS: Record<string, string> = {
	General: 'Chung',
};
const SIZE_LABELS: Record<string, string> = {
	Standard: 'Tiêu chuẩn',
	Square: 'Vuông',
	Widescreen: 'Màn hình rộng',
	Portrait: 'Ảnh dọc',
	Grid: 'Lưới',
	Landscape: 'Ảnh ngang',
	Story: 'Tin',
	Thumbnail: 'Ảnh thu nhỏ',
	'Channel Art': 'Ảnh bìa kênh',
	Post: 'Bài đăng',
	Header: 'Ảnh đầu trang',
	Link: 'Liên kết',
	Cover: 'Ảnh bìa',
	'Event Cover': 'Ảnh bìa sự kiện',
	Banner: 'Biểu ngữ',
	Pin: 'Ghim',
	'Long Pin': 'Ghim dài',
};
const SEARCH_LABELS = Object.entries({
	...SERIES_LABELS,
	...SIZE_LABELS,
}).sort(([, a], [, b]) => b.length - a.length);

const displaySizeTitle = (size: {
	series: string;
	name: string;
}) => {
	const series = SERIES_LABELS[size.series] ?? size.series;
	const name = SIZE_LABELS[size.name] ?? size.name;
	return size.series === 'General' ? name : `${series} ${name}`;
};

export default class SizePopover extends Component<Signature> {
	id = `${guidFor(this)}-size`;
	@tracked text = '';
	@tracked open = false;
	#panel?: HTMLElement;

	get selected() {
		return sizeFor(
			this.args.width,
			this.args.height,
			this.args.picked,
		);
	}

	get title() {
		const { selected } = this;
		return selected ? displaySizeTitle(selected) : 'Tùy chỉnh';
	}

	@cached
	get series() {
		const picked = this.selected?.id;
		const query = SEARCH_LABELS.reduce(
			(text, [source, label]) =>
				text
					.toLocaleLowerCase()
					.split(label.toLocaleLowerCase())
					.join(source.toLocaleLowerCase()),
			this.text,
		);
		return findSizes(query).map((s) => ({
			...s,
			name: SERIES_LABELS[s.name] ?? s.name,
			cells: s.sizes.map((size) => ({
				size,
				glyph: {
					name: SIZE_LABELS[size.name] ?? size.name,
					widthMM: size.width,
					heightMM: size.height,
				},
				text: `${size.width} × ${size.height}`,
				mark: size.id === picked ? 1 : undefined,
			})),
		}));
	}

	find = (text: string) => (this.text = text);

	pick = (size: CanvasSize) => {
		this.args.onPick(size);
		if (this.#panel) hide(this.#panel);
	};

	trigger = modifier((button: HTMLButtonElement) => {
		const panel = panelFor(button, this.id);
		this.#panel = panel;
		const detach = attach(panel, button, {
			placement: 'bottom-start',
			invokes: true,
			haspopup: 'dialog',
		});
		const opening = (event: ToggleEvent) => {
			this.open = event.newState === 'open';
			if (this.open) this.text = '';
		};
		const opened = () => {
			if (!isOpen(panel)) return;
			panel.querySelector<HTMLInputElement>(
				'.paper-find',
			)?.focus({ preventScroll: true });
		};
		panel.addEventListener('beforetoggle', opening);
		panel.addEventListener('toggle', opened);
		return () => {
			panel.removeEventListener('beforetoggle', opening);
			panel.removeEventListener('toggle', opened);
			detach();
		};
	});

	<template>
		<button
			type="button"
			class="canon-menu-cell paper-popover-trigger"
			aria-label="Kích thước, {{this.title}}"
			{{this.trigger}}
			...attributes
		>
			<span
				class="canon-menu-cell-title"
			>{{this.title}}</span>
			<span
				class="canon-menu-cell-icon"
				aria-hidden="true"
			><ChevronsUpDown /></span>
		</button>
		<div
			id={{this.id}}
			class="canon-popover paper-popover"
			popover="auto"
			role="dialog"
			aria-label="Kích thước"
		>
			<CanonRows @framed={{true}}>
				<CanonHeading @text="Kích thước" />
				<CanonTextCell
					class="paper-find"
					aria-label="Tìm kiếm"
					autocomplete="off"
					autocapitalize="none"
					spellcheck="false"
					@value={{this.text}}
					@placeholder={{findPlaceholder}}
					@onChange={{this.find}}
				/>
			</CanonRows>
			{{#if this.open}}
				<CanonRows
					class="paper-popover-list"
					@framed={{true}}
				>
					{{#each
						this.series key="id"
						as |series|
					}}
						<CanonHeading
							@text={{series.name}}
						/>
						<CanonGrid @columns={{3}}>
							{{#each
								series.cells
								key="size.id"
								as |cell|
							}}
								<Cell
									@size={{cell.glyph}}
									@text={{cell.text}}
									@mark={{cell.mark}}
									@tick={{true}}
									@onPick={{fn
										this.pick
										cell.size
									}}
								/>
							{{/each}}
						</CanonGrid>
					{{else}}
						<CanonEmptyRow
							@text="Không tìm thấy kết quả"
						/>
					{{/each}}
				</CanonRows>
			{{/if}}
		</div>
	</template>
}

