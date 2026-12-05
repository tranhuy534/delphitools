import Component from '@glimmer/component';
import { cached, tracked } from '@glimmer/tracking';
import { fn } from '@ember/helper';
import { on } from '@ember/modifier';
import { service } from '@ember/service';
import type Owner from '@ember/owner';
import CanonButton from 'hackvncanon/components/canon-button';
import CanonCanvas from 'hackvncanon/components/canon-canvas';
import CanonGrid from 'hackvncanon/components/canon-grid';
import CanonHeading from 'hackvncanon/components/canon-heading';
import CanonRow from 'hackvncanon/components/canon-row';
import CanonRows from 'hackvncanon/components/canon-rows';
import CanonSegmented from 'hackvncanon/components/canon-segmented';
import CanonSplit from 'hackvncanon/components/canon-split';
import CanonStatus from 'hackvncanon/components/canon-status';
import CanonStepper from 'hackvncanon/components/canon-stepper';
import type CanonToastService from 'hackvncanon/services/canon-toast';
import { IconSvg } from 'hack-vn/components/icon';
import { parse } from 'hack-vn/lib/recipe-parse';
import { EXAMPLES } from 'hack-vn/lib/recipe-examples';
import { render, type Cell } from 'hack-vn/lib/recipe-layout';
import { parseNumber, type Display } from 'hack-vn/lib/recipe-scale';
import { toHtml, toPrintable, toText } from 'hack-vn/lib/recipe-export';
import MarkedEditor from 'hack-vn/components/tools/media/marked-editor';
import Picture from 'hack-vn/components/tools/recipe-table/picture';
import { syntaxLines } from 'hack-vn/components/tools/recipe-table/syntax';
import './recipe-table/recipe-table.css';

const SAMPLE = `title: Aglio e olio
serves: 2
units: metric

> Muối cho nồi nước lớn

chiên | 2 phút
- dầu oliu: 2 Thìa
- tỏi: 2 tép / lát
- bột ớt: 1 chút
= sốt

luộc | 9 phút
- spaghetti: 200 g
- nước: đã muối
ráo
x hầu hết nước
= nước mì
trộn | 1 phút
@ sốt
làm lỏng
@ nước mì | ¼ cốc
trình bày
- phô mai parmesan: 30 g | bào
- rau mùi: 1 nắm / băm
- dầu oliu: 1 Thìa`;

const PLACEHOLDER = 'Viết công thức theo dạng bảng kiểu Cooking for Engineers';
const ABOUT =
	'Công cụ Bảng công thức giúp bạn viết công thức nấu ăn thành bảng thao tác dễ đọc. Dữ liệu dùng ClaraScript, một định dạng văn bản thuần.';
const STORAGE_KEY = 'dt-recipe-text';
const DISPLAYS: Display[] = ['written', 'metric', 'imperial'];
const DISPLAY_LABELS = ['Theo văn bản', 'Hệ mét', 'Hệ Anh'];

const NewIcon = <template><IconSvg @name="file-plus" /></template>;
const CopyIcon = <template><IconSvg @name="copy" /></template>;
const AlertIcon = <template><IconSvg @name="triangle-alert" /></template>;
const PrintIcon = <template><IconSvg @name="printer" /></template>;

function load(): string {
	try {
		return localStorage.getItem(STORAGE_KEY) ?? SAMPLE;
	} catch {
		return SAMPLE;
	}
}

function save(text: string) {
	try {
		localStorage.setItem(STORAGE_KEY, text);
	} catch {
		// private mode: visit only
	}
}

export default class RecipeTableTool extends Component {
	@service('canon-toast') declare toast: CanonToastService;

	@tracked text: string;
	@tracked amountRaw: string | null = null;
	@tracked display: Display = 'written';
	@tracked done: ReadonlySet<string> = new Set();
	@tracked copyFailed = false;
	@tracked pictureHeight?: number;
	#failedTimer?: ReturnType<typeof setTimeout>;
	#persists = true;

	constructor(owner: Owner, args: object) {
		super(owner, args);
		const query = new URLSearchParams(window.location.search);
		const sample = EXAMPLES.find(
			(e) => e.id === query.get('rtSample'),
		);
		const given = query.get('rtText') ?? sample?.text;
		this.#persists = given === undefined;
		this.text = given ?? load();
		const units = DISPLAYS.indexOf(query.get('rtUnits') as Display);
		if (units > 0) this.display = DISPLAYS[units]!;
		this.amountRaw = query.get('rtScale');
	}

	willDestroy() {
		super.willDestroy();
		clearTimeout(this.#failedTimer);
	}

	@cached
	get recipe() {
		return parse(this.text);
	}

	@cached
	get lines() {
		const flagged = new Set(
			this.recipe.problems.map((p) => p.line),
		);
		return syntaxLines(this.text).map((runs, index) => ({
			runs: runs.length ? runs : [{ text: ' ', kind: null }],
			lit: flagged.has(index + 1),
		}));
	}

	get baseline() {
		return this.recipe.serves;
	}

	get amount(): number {
		const fallback = this.baseline ?? 1;
		if (this.amountRaw === null) return fallback;
		const n = parseNumber(this.amountRaw);
		return Number.isFinite(n) && n > 0 ? n : fallback;
	}

	get amountText() {
		return this.amountRaw ?? String(this.baseline ?? 1);
	}

	get scaleTitle() {
		return this.baseline ? 'Số khẩu phần mới' : 'Nhân với';
	}

	get factor() {
		const { serves } = this.recipe;
		return serves ? this.amount / serves : this.amount;
	}

	@cached
	get rendered() {
		return render(this.recipe, {
			factor: this.factor,
			display: this.display,
		});
	}

	get blank() {
		const { title, ingredients, grid, notes } = this.rendered;
		return (
			!title &&
			!ingredients.length &&
			!grid.rows &&
			!notes.length
		);
	}

	get displayIndex() {
		return DISPLAYS.indexOf(this.display);
	}

	get displayLabels() {
		return DISPLAY_LABELS;
	}

	get examples() {
		return EXAMPLES;
	}

	get placeholder() {
		return PLACEHOLDER;
	}

	get untouched() {
		const text = this.text.trim();
		return (
			!text ||
			text === SAMPLE.trim() ||
			EXAMPLES.some((e) => e.text.trim() === text)
		);
	}

	get copyText() {
		return this.copyFailed ? 'Sao chép thất bại' : 'Sao chép HTML';
	}

	get copyIcon() {
		return this.copyFailed ? AlertIcon : CopyIcon;
	}

	isDone = (cell: Cell) => this.done.has(`${cell.row}:${cell.col}`);

	setText = (text: string) => {
		this.text = text;
		if (this.#persists) save(text);
	};

	setAmount = (event: Event) => {
		this.amountRaw = (event.target as HTMLInputElement).value;
	};

	step = (delta: number) => {
		const min = this.baseline ? 1 : 0.25;
		this.amountRaw = String(Math.max(min, this.amount + delta));
	};

	stepKey = (event: KeyboardEvent) => {
		const delta = { ArrowUp: 1, ArrowDown: -1 }[event.key];
		if (!delta) return;
		event.preventDefault();
		this.step(delta);
	};

	setDisplay = (index: number) => {
		this.display = DISPLAYS[index] ?? 'written';
	};

	toggleDone = (cell: Cell) => {
		const key = `${cell.row}:${cell.col}`;
		const next = new Set(this.done);
		if (next.has(key)) next.delete(key);
		else next.add(key);
		this.done = next;
	};

	loadExample = (id: string) => {
		const chosen = EXAMPLES.find((e) => e.id === id);
		if (!chosen) return;
		if (!this.untouched && !confirm('Discard recipe?')) return;
		this.setText(chosen.text);
		this.done = new Set();
	};

	reset = () => {
		if (!this.untouched && !confirm('Discard recipe?')) return;
		this.setText('');
		this.done = new Set();
	};

	copyHtml = async () => {
		const out = this.rendered;
		const html = toHtml(out);
		const text = toText(out);
		let ok = true;
		try {
			await navigator.clipboard.write([
				new ClipboardItem({
					'text/html': new Blob([html], {
						type: 'text/html',
					}),
					'text/plain': new Blob([text], {
						type: 'text/plain',
					}),
				}),
			]);
		} catch {
			try {
				await navigator.clipboard.writeText(text);
			} catch {
				ok = false;
			}
		}
		if (this.isDestroying) return;
		clearTimeout(this.#failedTimer);
		this.copyFailed = !ok;
		if (ok) this.toast.show(out.title || undefined);
		else
			this.#failedTimer = setTimeout(
				() => (this.copyFailed = false),
				2000,
			);
	};

	savePdf = () => {
		const frame = document.createElement('iframe');
		frame.setAttribute('aria-hidden', 'true');
		frame.className = 'rt-print';
		frame.srcdoc = toPrintable(this.rendered);
		frame.addEventListener('load', () => {
			const view = frame.contentWindow;
			if (!view) return;
			const drop = () => frame.remove();
			view.addEventListener('afterprint', drop, {
				once: true,
			});
			void Promise.resolve(view.document.fonts?.ready).then(
				() => {
					view.focus();
					view.print();
					setTimeout(drop, 60000);
				},
			);
		});
		document.body.append(frame);
	};

	measured = (height: number) => {
		if (height + 4 !== this.pictureHeight)
			this.pictureHeight = height + 4;
	};

	<template>
		<CanonSplit
			class="recipe-table"
			@halves={{true}}
			@collapsesTo={{150}}
		>
			<:sidebar>
				<CanonCanvas @height={{this.pictureHeight}}>
					<Picture
						@rendered={{this.rendered}}
						@blank={{this.blank}}
						@isDone={{this.isDone}}
						@onToggle={{this.toggleDone}}
						@onHeight={{this.measured}}
					/>
				</CanonCanvas>
			</:sidebar>
			<:main>
				<CanonRows @framed={{true}}>
					<div class="rt-editor-head">
						<CanonHeading
							@text="Công thức"
						/>
						<CanonButton
							data-action="new"
							@kind="cell"
							@text="Mới"
							@icon={{NewIcon}}
							@onClick={{this.reset}}
						/>
					</div>
					<MarkedEditor
						class="rt-editor"
						@text={{this.text}}
						@lines={{this.lines}}
						@placeholder={{this.placeholder}}
						@label="Công thức"
						@onInput={{this.setText}}
					>
						<:line as |line|>
							{{~#each
								line.runs
								as |run|
							~}}
								<span
									class="rt-t--{{run.kind}}"
								>{{run.text}}</span>
							{{~/each~}}
						</:line>
					</MarkedEditor>
					{{#each
						this.recipe.problems
						as |problem|
					}}
						<CanonStatus
							class="rt-problem"
							@text="Dòng {{problem.line}}: {{problem.message}}"
							@tone="warn"
							@row={{true}}
						/>
					{{/each}}
				</CanonRows>
				<CanonRows @framed={{true}}>
					<CanonRow
						@title={{this.scaleTitle}}
						@form="flush"
						as |titleId|
					>
						<CanonStepper
							class="rt-scale"
							@onStep={{this.step}}
						>
							<input
								class="canon-stepper-field rt-amount"
								type="text"
								inputmode="decimal"
								autocomplete="off"
								spellcheck="false"
								enterkeyhint="done"
								aria-labelledby={{titleId}}
								value={{this.amountText}}
								{{on
									"input"
									this.setAmount
								}}
								{{on
									"keydown"
									this.stepKey
								}}
							/>
						</CanonStepper>
					</CanonRow>
					<CanonHeading @text="Đơn vị" />
					<CanonSegmented
						class="rt-units"
						aria-label="Đơn vị"
						@items={{this.displayLabels}}
						@selected={{this.displayIndex}}
						@onChange={{this.setDisplay}}
					/>
				</CanonRows>
				<CanonRows @framed={{true}}>
					<CanonGrid>
						<CanonButton
							data-action="copy"
							class={{if
								this.copyFailed
								"rt-failed"
							}}
							@text={{this.copyText}}
							@icon={{this.copyIcon}}
							@disabled={{this.blank}}
							@onClick={{this.copyHtml}}
						/>
						<CanonButton
							data-action="pdf"
							@text="Lưu thành PDF"
							@icon={{PrintIcon}}
							@iconStyle="oversized"
							@kind="primary"
							@disabled={{this.blank}}
							@onClick={{this.savePdf}}
						/>
					</CanonGrid>
				</CanonRows>
				<CanonRows @framed={{true}}>
					<CanonHeading @text="Ví dụ" />
					{{#each
						this.examples key="id"
						as |example|
					}}
						<button
							type="button"
							class="rt-example"
							data-action="example"
							data-example={{example.id}}
							{{on
								"click"
								(fn
									this.loadExample
									example.id
								)
							}}
						>
							<span
								class="rt-example-name"
							>{{example.name}}</span>
							<span
								class="rt-example-category"
							>{{example.category}}</span>
						</button>
					{{/each}}
				</CanonRows>
				<CanonRows @framed={{true}}>
					<div class="rt-about">
						<p>{{ABOUT}}</p>
						<p>Bạn có thể tải tài liệu tham
							khảo ClaraScript dạng
							PDF
							<a
								href="/clarascript-reference.pdf"
								download
							>tại đây</a>. Các ví dụ
							minh họa cách sử dụng
							công cụ.</p>
					</div>
				</CanonRows>
			</:main>
		</CanonSplit>
	</template>
}

