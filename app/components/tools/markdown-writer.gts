import Component from '@glimmer/component';
import { cached, tracked } from '@glimmer/tracking';
import { fn } from '@ember/helper';
import { on } from '@ember/modifier';
import { service } from '@ember/service';
import { modifier } from 'ember-modifier';
import type Owner from '@ember/owner';
import CanonButton from 'hackvncanon/components/canon-button';
import CanonCanvas from 'hackvncanon/components/canon-canvas';
import CanonEmptyRow from 'hackvncanon/components/canon-empty-row';
import CanonFigure from 'hackvncanon/components/canon-figure';
import CanonGrid from 'hackvncanon/components/canon-grid';
import CanonHeading from 'hackvncanon/components/canon-heading';
import CanonRow from 'hackvncanon/components/canon-row';
import CanonRows from 'hackvncanon/components/canon-rows';
import CanonSplit from 'hackvncanon/components/canon-split';
import CanonStatus from 'hackvncanon/components/canon-status';
import CanonSwitch from 'hackvncanon/components/canon-switch';
import CanonTextCell from 'hackvncanon/components/canon-text-cell';
import CanonValueLine from 'hackvncanon/components/canon-value-line';
import type CanonToastService from 'hackvncanon/services/canon-toast';
import { IconSvg } from 'hack-vn/components/icon';
import MarkedEditor from 'hack-vn/components/tools/media/marked-editor';
import { downloadText } from 'hack-vn/lib/download';
import { downloadIcon, passAlong } from 'hack-vn/lib/flow-hooks';
import { TEXT_ACCEPT, acceptAttr } from 'hack-vn/lib/tools';
import filePaste, { matchesAccept } from 'hack-vn/modifiers/file-paste';
import {
	addLineNumbers,
	decodeUrl,
	encodeUrl,
	extract,
	findRanges,
	pieces,
	removeDuplicates,
	removeEmptyLines,
	removeExtraSpaces,
	removeLineBreaks,
	removeLineNumbers,
	replaceIn,
	reverseLines,
	shuffleLines,
	sortByLength,
	sortLines,
	sortLinesReverse,
	toCamelCase,
	toKebabCase,
	toLower,
	toSentenceCase,
	toSnakeCase,
	toTitleCase,
	toUpper,
	trimWhitespace,
	wrapAt,
	type ExtractKind,
} from 'hack-vn/components/tools/markdown-writer/text-ops';
import './markdown-writer/markdown-writer.css';

const STORAGE_KEY = 'hackvntools-scratchpad';
const ACCEPT = acceptAttr(TEXT_ACCEPT);
const saveDelay = 1000;
const listed = 50;
// ponytail: marks past this stay unlit; the count stays exact
const markLimit = 10_000;

interface Transform {
	label: string;
	run: (text: string) => string;
	title?: string;
}

const caseOps: Transform[] = [
	{ label: 'CHỮ HOA', run: toUpper },
	{ label: 'chữ thường', run: toLower },
	{ label: 'Viết Hoa Mỗi Từ', run: toTitleCase },
	{ label: 'Kiểu câu', run: toSentenceCase },
	{ label: 'camelCase', run: toCamelCase },
	{ label: 'snake_case', run: toSnakeCase },
	{ label: 'kebab-case', run: toKebabCase },
];

const lineOps: Transform[] = [
	{ label: 'Sắp xếp A–Z', run: sortLines },
	{ label: 'Sắp xếp Z–A', run: sortLinesReverse },
	{ label: 'Sắp xếp theo độ dài', run: sortByLength },
	{ label: 'Đảo ngược thứ tự', run: reverseLines },
	{ label: 'Trộn ngẫu nhiên', run: shuffleLines },
	{ label: 'Xóa dòng trùng', run: removeDuplicates },
	{ label: 'Thêm số dòng', run: addLineNumbers },
	{ label: 'Xóa số dòng', run: removeLineNumbers },
];

const cleanOps: Transform[] = [
	{ label: 'Xóa khoảng trắng thừa ở dòng', run: trimWhitespace },
	{ label: 'Xóa dòng trống', run: removeEmptyLines },
	{ label: 'Xóa khoảng trắng dư', run: removeExtraSpaces },
	{ label: 'Nối các dòng', run: removeLineBreaks },
	{ label: 'Ngắt dòng ở 80 ký tự', run: (text) => wrapAt(text, 80) },
	{ label: 'Ngắt dòng ở 120 ký tự', run: (text) => wrapAt(text, 120) },
	{
		label: 'Mã hóa URL',
		run: encodeUrl,
		title: 'Mã hóa ký tự đặc biệt (ví dụ: / → %2F)',
	},
];

const extractOps: { label: string; kind: ExtractKind }[] = [
	{ label: 'Địa chỉ email', kind: 'emails' },
	{ label: 'Đường dẫn URL', kind: 'urls' },
	{ label: 'Số', kind: 'numbers' },
];

const FilesIcon = <template><IconSvg @name="folder" /></template>;
const ClearIcon = <template><IconSvg @name="trash-2" /></template>;
const CopyIcon = <template><IconSvg @name="copy" /></template>;
const DownloadIcon = <template><IconSvg @name={{(downloadIcon)}} /></template>;

const count = (n: number) => n.toLocaleString();

function readStore(): string {
	try {
		return localStorage.getItem(STORAGE_KEY) ?? '';
	} catch {
		return '';
	}
}

function writeStore(text: string) {
	try {
		if (text) localStorage.setItem(STORAGE_KEY, text);
		else localStorage.removeItem(STORAGE_KEY);
	} catch {
		// private mode: the draft stays in memory
	}
}

export default class MarkdownWriterTool extends Component {
	@service('canon-toast') declare toast: CanonToastService;

	@tracked text = '';
	@tracked lastSaved: Date | null = null;
	@tracked findText = '';
	@tracked replaceText = '';
	@tracked useRegex = false;
	@tracked extracted: string[] | null = null;
	@tracked decodeFailed = false;

	#editor?: HTMLTextAreaElement;
	#file?: HTMLInputElement;
	#saveTimer?: number;
	#persists = true;

	constructor(owner: Owner, args: object) {
		super(owner, args);
		const query = new URLSearchParams(window.location.search);
		const padText = query.get('padText');
		if (padText !== null) {
			this.text = padText.replaceAll('\\n', '\n');
			this.#persists = false;
		} else {
			this.text = readStore();
		}
		this.findText = query.get('padFind') ?? '';
		this.useRegex = query.get('padRegex') === '1';
		const kind = query.get('padExtract');
		if (kind && extractOps.some((op) => op.kind === kind))
			this.runExtract(kind as ExtractKind);
		window.addEventListener('pagehide', this.#flush);
	}

	willDestroy() {
		super.willDestroy();
		window.removeEventListener('pagehide', this.#flush);
		this.#flush();
	}

	#flush = () => {
		if (this.#saveTimer === undefined) return;
		window.clearTimeout(this.#saveTimer);
		this.#saveTimer = undefined;
		writeStore(this.text);
	};

	get caseOps() {
		return caseOps;
	}

	get lineOps() {
		return lineOps;
	}

	get cleanOps() {
		return cleanOps;
	}

	get extractOps() {
		return extractOps;
	}

	get empty() {
		return !this.text;
	}

	get words() {
		const trimmed = this.text.trim();
		return count(trimmed ? trimmed.split(/\s+/).length : 0);
	}

	get chars() {
		return count(this.text.length);
	}

	get lines() {
		return count(this.text ? this.text.split('\n').length : 0);
	}

	get savedAt() {
		return this.lastSaved?.toLocaleTimeString() ?? '';
	}

	@cached
	get ranges() {
		return findRanges(this.text, this.findText, this.useRegex);
	}

	get badPattern() {
		return this.ranges === null;
	}

	get matchCount() {
		return this.ranges?.length ?? 0;
	}

	get matchText() {
		return count(this.matchCount);
	}

	get matchUnit() {
		return 'kết quả';
	}

	get cantReplace() {
		return this.matchCount === 0;
	}

	get pieces() {
		return pieces(
			this.text,
			(this.ranges ?? []).slice(0, markLimit),
		);
	}

	get extractHeading() {
		const found = this.extracted;
		return found?.length
			? `Đã tìm thấy ${count(found.length)} mục`
			: 'Trích xuất';
	}

	get hasExtracted() {
		return this.extracted !== null;
	}

	get listedItems() {
		return this.extracted?.slice(0, listed) ?? [];
	}

	editorElement = modifier((element: HTMLElement) => {
		this.#editor = element.querySelector('textarea') ?? undefined;
	});

	fileField = modifier((element: HTMLInputElement) => {
		this.#file = element;
	});

	setText = (text: string) => {
		this.text = text;
		if (!this.#persists) return;
		window.clearTimeout(this.#saveTimer);
		this.#saveTimer = window.setTimeout(() => {
			this.#saveTimer = undefined;
			writeStore(this.text);
			this.lastSaved = this.text ? new Date() : null;
		}, saveDelay);
	};

	#write(next: string) {
		const editor = this.#editor;
		if (!editor || next === editor.value) return;
		const back = document.activeElement as HTMLElement | null;
		const scroller = editor.closest('.mw-scroll');
		const top = scroller?.scrollTop ?? 0;
		const caret = Math.min(editor.selectionStart, next.length);
		editor.focus({ preventScroll: true });
		editor.select();
		document.execCommand('insertText', false, next);
		if (editor.value !== next) editor.value = next;
		editor.setSelectionRange(caret, caret);
		if (scroller) scroller.scrollTop = top;
		if (back && back !== editor)
			back.focus({ preventScroll: true });
		this.setText(editor.value);
	}

	apply = (op: Transform) => {
		this.decodeFailed = false;
		this.#write(op.run(this.text));
	};

	decode = () => {
		this.decodeFailed = false;
		try {
			this.#write(decodeUrl(this.text));
		} catch {
			this.decodeFailed = true;
		}
	};

	setFind = (value: string) => (this.findText = value);

	setReplace = (value: string) => (this.replaceText = value);

	setRegex = (on: boolean) => (this.useRegex = on);

	replace = (all: boolean) => {
		if (this.cantReplace) return;
		this.#write(
			replaceIn(
				this.text,
				this.findText,
				this.replaceText,
				this.useRegex,
				all,
			),
		);
	};

	runExtract = (kind: ExtractKind) => {
		this.extracted = extract(this.text, kind);
	};

	copyFound = () =>
		void this.toast.copy(this.extracted?.join('\n') ?? '');

	copy = () => void this.toast.copy(this.text);

	download = () =>
		downloadText(this.text, 'scratchpad.txt', 'text/plain');

	clear = () => {
		if (!confirm('Clear all content?')) return;
		this.#write('');
		window.clearTimeout(this.#saveTimer);
		this.#saveTimer = undefined;
		if (this.#persists) writeStore('');
		this.lastSaved = null;
	};

	openFiles = () => this.#file?.click();

	pick = (event: Event) => {
		const field = event.target as HTMLInputElement;
		const file = field.files?.[0];
		field.value = '';
		if (file) void this.readFile(file);
	};

	readFile = async (file: File) => {
		if (!matchesAccept(file, ACCEPT)) return;
		if (this.text.trim() && !confirm('Replace draft?')) return;
		const text = await file.text();
		if (!this.isDestroying) this.#write(text);
	};

	drop = (event: DragEvent) => {
		const file = event.dataTransfer?.files[0];
		if (!file) return;
		event.preventDefault();
		void this.readFile(file);
	};

	dragOver = (event: DragEvent) => {
		if (event.dataTransfer?.types.includes('Files'))
			event.preventDefault();
	};

	<template>
		<CanonSplit
			class="markdown-writer"
			@halves={{true}}
			@collapsesTo={{180}}
			{{filePaste this.readFile accept=ACCEPT}}
			{{on "drop" this.drop}}
			{{on "dragover" this.dragOver}}
		>
			<:sidebar>
				<CanonCanvas @height={{2000}}>
					<div class="mw-editor">
						<div class="mw-strip">
							<span
								class="mw-counts"
								role="group"
								aria-label="{{this.words}} từ, {{this.chars}} ký tự, {{this.lines}} dòng"
							>
								<CanonFigure
									@text={{this.words}}
									@unit="words"
									@size={{15}}
									@colour="var(--canon-foreground)"
								/>
								<CanonFigure
									@text={{this.chars}}
									@unit="chars"
									@size={{15}}
									@colour="var(--canon-foreground)"
								/>
								<CanonFigure
									@text={{this.lines}}
									@unit="lines"
									@size={{15}}
									@colour="var(--canon-foreground)"
								/>
							</span>
							{{#if this.lastSaved}}
								<span
									class="mw-saved"
								>Saved
									{{this.savedAt}}</span>
							{{/if}}
						</div>
						<div class="mw-scroll">
							<MarkedEditor
								class="mw-text"
								@text={{this.text}}
								@placeholder="Dán hoặc nhập văn bản tại đây…"
								@label="Văn bản"
								@onInput={{this.setText}}
								{{this.editorElement}}
							>
								{{~#each
									this.pieces
									as |piece|
								~}}
									<span
										class={{if
											piece.hit
											"mw-hit"
										}}
									>{{piece.text}}</span>
								{{~/each~}}
							</MarkedEditor>
						</div>
					</div>
				</CanonCanvas>
			</:sidebar>
			<:main>
				<CanonRows @framed={{true}}>
					<CanonHeading @text="Văn bản" />
					<CanonGrid @columns={{2}}>
						<CanonButton
							@text="Tệp"
							@icon={{FilesIcon}}
							@onClick={{this.openFiles}}
						/>
						<CanonButton
							@text="Xóa"
							@icon={{ClearIcon}}
							@disabled={{this.empty}}
							@onClick={{this.clear}}
						/>
					</CanonGrid>
					<input
						type="file"
						accept={{ACCEPT}}
						hidden
						aria-label="Tệp"
						{{this.fileField}}
						{{on "change" this.pick}}
					/>
					<CanonGrid>
						<CanonButton
							class="mw-download"
							@text={{passAlong
								"Tải xuống"
							}}
							@icon={{DownloadIcon}}
							@disabled={{this.empty}}
							@onClick={{this.download}}
						/>
						<CanonButton
							class="mw-copy"
							@text="Sao chép"
							@icon={{CopyIcon}}
							@iconStyle="oversized"
							@kind="primary"
							@disabled={{this.empty}}
							@onClick={{this.copy}}
						/>
					</CanonGrid>
				</CanonRows>
				<CanonRows @framed={{true}}>
					<CanonHeading @text="Kiểu chữ" />
					<CanonGrid @columns={{2}}>
						{{#each this.caseOps as |op|}}
							<CanonButton
								@text={{op.label}}
								@onClick={{fn
									this.apply
									op
								}}
							/>
						{{/each}}
					</CanonGrid>
				</CanonRows>
				<CanonRows @framed={{true}}>
					<CanonHeading @text="Dòng" />
					<CanonGrid @columns={{2}}>
						{{#each this.lineOps as |op|}}
							<CanonButton
								@text={{op.label}}
								@onClick={{fn
									this.apply
									op
								}}
							/>
						{{/each}}
					</CanonGrid>
				</CanonRows>
				<CanonRows @framed={{true}}>
					<CanonHeading @text="Dọn dẹp" />
					<CanonGrid @columns={{2}}>
						{{#each this.cleanOps as |op|}}
							<CanonButton
								title={{op.title}}
								@text={{op.label}}
								@onClick={{fn
									this.apply
									op
								}}
							/>
						{{/each}}
						<CanonButton
							title="Decode %XX characters (e.g. %2F → /)"
							@text="Giải mã URL"
							@onClick={{this.decode}}
						/>
					</CanonGrid>
					{{#if this.decodeFailed}}
						<CanonStatus
							@text="Chuỗi thoát không hợp lệ"
							@tone="warn"
							@row={{true}}
						/>
					{{/if}}
				</CanonRows>
				<CanonRows @framed={{true}}>
					<CanonHeading @text="Tìm và thay thế" />
					<label class="mw-field">
						<IconSvg @name="search" />
						<CanonTextCell
							@value={{this.findText}}
							@placeholder="Tìm"
							@onChange={{this.setFind}}
							aria-label="Tìm"
							autocomplete="off"
							autocapitalize="off"
							spellcheck="false"
						/>
					</label>
					<label class="mw-field">
						<IconSvg
							@name="corner-down-right"
						/>
						<CanonTextCell
							@value={{this.replaceText}}
							@placeholder="Thay thế"
							@onChange={{this.setReplace}}
							aria-label="Thay thế"
							autocomplete="off"
							autocapitalize="off"
							spellcheck="false"
						/>
					</label>
					<div class="mw-find-status">
						<CanonRow
							@title="Biểu thức chính quy"
							as |titleId|
						>
							<CanonSwitch
								aria-labelledby={{titleId}}
								@on={{this.useRegex}}
								@onChange={{this.setRegex}}
							/>
						</CanonRow>
						<span class="mw-find-count">
							{{#if this.badPattern}}
								<CanonStatus
									@text="Biểu thức chính quy không hợp lệ"
									@tone="warn"
								/>
							{{else if
								this.findText
							}}
								<CanonFigure
									@text={{this.matchText}}
									@unit={{this.matchUnit}}
									@size={{17}}
									@colour="var(--canon-foreground)"
								/>
							{{/if}}
						</span>
					</div>
					<CanonGrid @columns={{2}}>
						<CanonButton
							@text="Thay thế"
							@disabled={{this.cantReplace}}
							@onClick={{fn
								this.replace
								false
							}}
						/>
						<CanonButton
							@text="Thay thế tất cả"
							@disabled={{this.cantReplace}}
							@onClick={{fn
								this.replace
								true
							}}
						/>
					</CanonGrid>
				</CanonRows>
				<CanonRows @framed={{true}}>
					<CanonHeading
						@text={{this.extractHeading}}
					/>
					<CanonGrid @columns={{3}}>
						{{#each
							this.extractOps
							as |op|
						}}
							<CanonButton
								@text={{op.label}}
								@onClick={{fn
									this.runExtract
									op.kind
								}}
							/>
						{{/each}}
					</CanonGrid>
					{{#if this.hasExtracted}}
						{{#each
							this.listedItems
							key="@index"
							as |item index|
						}}
							<CanonValueLine
								@layout="numbered"
								@label={{rank
									index
								}}
								@value={{item}}
							/>
						{{else}}
							<CanonEmptyRow
								@text="Không có"
							/>
						{{/each}}
						{{#if this.listedItems.length}}
							<CanonButton
								@text="Sao chép tất cả"
								@icon={{CopyIcon}}
								@onClick={{this.copyFound}}
							/>
						{{/if}}
					{{/if}}
				</CanonRows>
			</:main>
		</CanonSplit>
	</template>
}

function rank(index: number) {
	return String(index + 1);
}

