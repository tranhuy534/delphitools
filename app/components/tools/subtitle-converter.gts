import Component from '@glimmer/component';
import { cached, tracked } from '@glimmer/tracking';
import { on } from '@ember/modifier';
import type Owner from '@ember/owner';
import { modifier } from 'ember-modifier';
import CanonButton from 'hackvncanon/components/canon-button';
import CanonCanvas from 'hackvncanon/components/canon-canvas';
import CanonCodeBlock from 'hackvncanon/components/canon-code-block';
import CanonDecimalField from 'hackvncanon/components/canon-decimal-field';
import CanonDropZone from 'hackvncanon/components/canon-drop-zone';
import CanonEmptyRow from 'hackvncanon/components/canon-empty-row';
import CanonFromTo from 'hackvncanon/components/canon-from-to';
import CanonHeading from 'hackvncanon/components/canon-heading';
import CanonRow from 'hackvncanon/components/canon-row';
import CanonRows from 'hackvncanon/components/canon-rows';
import CanonSegmented from 'hackvncanon/components/canon-segmented';
import CanonSplit from 'hackvncanon/components/canon-split';
import CanonStatus from 'hackvncanon/components/canon-status';
import CanonTextCell from 'hackvncanon/components/canon-text-cell';
import { IconSvg } from 'hack-vn/components/icon';
import CueTimeline, {
	type CueLane,
} from 'hack-vn/components/tools/media/cue-timeline';
import {
	RATES,
	downloadName,
	parseRatePair,
	ratePair,
} from 'hack-vn/components/tools/subtitle-converter/rates';
import Source from 'hack-vn/components/tools/text-tool/source';
import { downloadText } from 'hack-vn/lib/download';
import { downloadIcon, passAlong } from 'hack-vn/lib/flow-hooks';
import {
	detectFormat,
	formatTimestamp,
	parseSubtitles,
	scaleCues,
	shiftCues,
	writeSrt,
	writeVtt,
	type SubtitleFormat,
} from 'hack-vn/lib/subtitles';
import { SUBTITLE_ACCEPT } from 'hack-vn/lib/tools';
import filePaste, { matchesAccept } from 'hack-vn/modifiers/file-paste';
import './subtitle-converter/subtitle-converter.css';

const ACCEPT = SUBTITLE_ACCEPT.join(',');
const FORMATS: SubtitleFormat[] = ['srt', 'vtt'];
const FORMAT_LABELS = ['SRT', 'VTT'];
const MIME: Record<SubtitleFormat, string> = {
	srt: 'application/x-subrip',
	vtt: 'text/vtt',
};
const VTT_KINDS = ['', 'captions', 'subtitles', 'descriptions'];
const KIND_LABELS = VTT_KINDS.map((kind) => kind || '—');
const RATE_LABELS = RATES.map((rate) => rate.label);
const BAND_HEIGHT = 132;

const FileIcon = <template><IconSvg @name="captions" /></template>;
const Save = <template><IconSvg @name={{(downloadIcon)}} /></template>;

const keepPaste = (event: Event) => event.stopPropagation();

const editable = (target: EventTarget | null) =>
	target instanceof HTMLElement &&
	(target.isContentEditable || target.matches('input, textarea, select'));

const label = (format: SubtitleFormat | null) =>
	format ? FORMAT_LABELS[FORMATS.indexOf(format)] : undefined;

export default class SubtitleConverterTool extends Component {
	@tracked input = '';
	@tracked fileName = '';
	@tracked target: SubtitleFormat = 'vtt';
	@tracked shiftSeconds = 0;
	@tracked scaleFactor = 1;
	@tracked rateFrom?: number;
	@tracked rateTo?: number;
	@tracked vttKind = '';
	@tracked vttLanguage = '';

	constructor(owner: Owner, args: object) {
		super(owner, args);
		const query = new URLSearchParams(window.location.search);
		const text = query.get('subText');
		if (text) this.#load(text, '');
		const shift = Number(query.get('subShift'));
		if (Number.isFinite(shift)) this.shiftSeconds = shift;
		const scale = Number(query.get('subScale'));
		if (scale > 0 && Number.isFinite(scale))
			this.scaleFactor = scale;
		const pair = parseRatePair(query.get('subRate'));
		if (pair) this.#pickRate(pair);
	}

	get detected() {
		return detectFormat(this.input);
	}

	@cached
	get cues() {
		return parseSubtitles(this.input);
	}

	@cached
	get adjusted() {
		let cues = this.cues;
		if (this.scaleFactor !== 1 && this.scaleFactor > 0)
			cues = scaleCues(cues, this.scaleFactor);
		if (this.shiftSeconds)
			cues = shiftCues(
				cues,
				Math.round(this.shiftSeconds * 1000),
			);
		return cues;
	}

	@cached
	get output() {
		if (this.adjusted.length === 0) return '';
		if (this.target === 'srt') return writeSrt(this.adjusted);
		return writeVtt(this.adjusted, {
			kind: this.vttKind,
			language: this.vttLanguage,
		});
	}

	get hasInput() {
		return this.input.trim().length > 0;
	}

	get noCues() {
		return this.hasInput && this.adjusted.length === 0;
	}

	get stats() {
		const cues = this.adjusted;
		const first = cues[0];
		const last = cues.at(-1);
		if (!first || !last) return '';
		return `${cues.length} đoạn · ${formatTimestamp(first.start, '.')} – ${formatTimestamp(last.end, '.')}`;
	}

	get inputHeading() {
		const detected = label(this.detected);
		return detected ? `Đầu vào · ${detected}` : 'Đầu vào';
	}

	get sourceFormat() {
		return label(this.detected);
	}

	get resultFormat() {
		return label(this.target)!;
	}

	get targetIndex() {
		return FORMATS.indexOf(this.target);
	}

	get kindIndex() {
		return Math.max(0, VTT_KINDS.indexOf(this.vttKind));
	}

	get isVtt() {
		return this.target === 'vtt';
	}

	get lanes(): CueLane[] {
		return [
			{ cues: this.cues, label: this.sourceFormat },
			{
				cues: this.adjusted,
				label: this.resultFormat,
				lit: true,
			},
		];
	}

	get timelineLabel() {
		return this.stats || 'Dòng thời gian';
	}

	get downloadText() {
		return passAlong('Tải xuống');
	}

	#load(text: string, fileName: string) {
		this.input = text;
		this.fileName = fileName;
		const detected = detectFormat(text);
		if (detected) this.target = detected === 'srt' ? 'vtt' : 'srt';
	}

	readFile = (file: File) => {
		void file.text().then((text) => {
			if (!this.isDestroying) this.#load(text, file.name);
		});
	};

	readFiles = (files: File[]) => {
		if (files[0]) this.readFile(files[0]);
	};

	setInput = (text: string) => {
		this.input = text;
		this.fileName = '';
	};

	pickTarget = (index: number) => {
		this.target = FORMATS[index] ?? 'vtt';
	};

	setShift = (seconds: number) => {
		this.shiftSeconds = seconds;
	};

	setScale = (factor: number) => {
		this.scaleFactor = factor;
		this.rateFrom = undefined;
		this.rateTo = undefined;
	};

	#pickRate({
		from,
		to,
		factor,
	}: {
		from: number;
		to: number;
		factor: number;
	}) {
		this.rateFrom = from;
		this.rateTo = to;
		this.scaleFactor = factor;
	}

	pickRateFrom = (index: number) =>
		this.#pickRate(ratePair(index, this.rateTo));

	pickRateTo = (index: number) =>
		this.#pickRate(ratePair(this.rateFrom, index));

	pickKind = (index: number) => {
		this.vttKind = VTT_KINDS[index] ?? '';
	};

	setLanguage = (language: string) => {
		this.vttLanguage = language;
	};

	download = () => {
		if (!this.output) return;
		downloadText(
			this.output,
			downloadName(this.fileName, this.target),
			MIME[this.target],
		);
	};

	allowDrop = (event: DragEvent) => {
		if (event.dataTransfer?.types.includes('Files'))
			event.preventDefault();
	};

	dropAnywhere = (event: DragEvent) => {
		if (event.defaultPrevented) return;
		const file = [...(event.dataTransfer?.files ?? [])].find((f) =>
			matchesAccept(f, ACCEPT),
		);
		if (!file) return;
		event.preventDefault();
		this.readFile(file);
	};

	pasteText = modifier(() => {
		const paste = (event: ClipboardEvent) => {
			if (
				editable(event.target) ||
				event.clipboardData?.files.length
			)
				return;
			const text =
				event.clipboardData?.getData('text/plain') ??
				'';
			if (!detectFormat(text)) return;
			event.preventDefault();
			this.setInput(text);
		};
		document.addEventListener('paste', paste);
		return () => document.removeEventListener('paste', paste);
	});

	<template>
		<CanonSplit
			class="subtitle-converter"
			@collapsesTo={{72}}
			@mainLeadsStacked={{true}}
			{{filePaste this.readFile accept=ACCEPT}}
			{{this.pasteText}}
			{{on "dragover" this.allowDrop}}
			{{on "drop" this.dropAnywhere}}
		>
			<:banner>
				<CanonCanvas
					@height={{BAND_HEIGHT}}
					@background="var(--canon-muted)"
				>
					<CueTimeline
						class="sc-timeline"
						@lanes={{this.lanes}}
						@label={{this.timelineLabel}}
					/>
				</CanonCanvas>
			</:banner>
			<:sidebar>
				<CanonRows @framed={{true}}>
					<CanonHeading @text="Định dạng đích" />
					<CanonSegmented
						class="sc-target"
						aria-label="Định dạng đích"
						@items={{FORMAT_LABELS}}
						@selected={{this.targetIndex}}
						@onChange={{this.pickTarget}}
					/>
					<CanonRow
						class="sc-shift"
						@title="Dịch thời gian (giây)"
						@form="flush"
						as |titleId|
					>
						<CanonDecimalField
							@value={{this.shiftSeconds}}
							@signed={{true}}
							@min={{-86400}}
							@max={{86400}}
							@labelledBy={{titleId}}
							@onChange={{this.setShift}}
						/>
					</CanonRow>
					<CanonRow
						class="sc-scale"
						@title="Tỷ lệ (×)"
						@form="flush"
						as |titleId|
					>
						<CanonDecimalField
							@value={{this.scaleFactor}}
							@unit="×"
							@step={{0.001}}
							@decimals={{6}}
							@min={{0.000001}}
							@max={{1000}}
							@labelledBy={{titleId}}
							@onChange={{this.setScale}}
						/>
					</CanonRow>
					<CanonHeading @text="Tốc độ khung hình" />
					<CanonFromTo
						class="sc-rate"
						@items={{RATE_LABELS}}
						@from={{this.rateFrom}}
						@to={{this.rateTo}}
						@fromLabel="Nguồn"
						@toLabel="Đích"
						@onFromChange={{this.pickRateFrom}}
						@onToChange={{this.pickRateTo}}
					/>
					{{#if this.isVtt}}
						<CanonHeading @text="Loại phụ đề" />
						<CanonSegmented
							class="sc-kind"
							aria-label="Loại phụ đề"
							@items={{KIND_LABELS}}
							@columns={{2}}
							@selected={{this.kindIndex}}
							@onChange={{this.pickKind}}
						/>
						<CanonRow
							class="sc-language"
							@title="Ngôn ngữ"
							@form="flush"
							as |titleId|
						>
							<CanonTextCell
								class="sc-language-cell"
								@value={{this.vttLanguage}}
								@placeholder="en"
								aria-labelledby={{titleId}}
								autocomplete="off"
								autocapitalize="off"
								spellcheck="false"
								@onChange={{this.setLanguage}}
							/>
						</CanonRow>
					{{/if}}
				</CanonRows>
			</:sidebar>
			<:main>
				<CanonRows class="sc-input" @framed={{true}}>
					<Source
						@heading={{this.inputHeading}}
						@text={{this.input}}
						@label="Đầu vào phụ đề"
						@onChange={{this.setInput}}
					/>
					{{#if this.fileName}}
						<CanonRow
							class="sc-file"
							@title={{this.fileName}}
							@icon={{FileIcon}}
						/>
					{{else}}
						{{#unless this.hasInput}}
							<CanonDropZone
								class="sc-drop"
								@prompt="Tệp SRT hoặc VTT"
								@icon={{FileIcon}}
								@accept={{ACCEPT}}
								@paste={{false}}
								@onFiles={{this.readFiles}}
								{{on
									"paste"
									keepPaste
								}}
							/>
						{{/unless}}
					{{/if}}
				</CanonRows>
				<CanonRows class="sc-output" @framed={{true}}>
					<CanonHeading @text="Kết quả" />
					{{#if this.stats}}
						<CanonRow
							class="sc-stats"
							@title={{this.stats}}
						/>
					{{/if}}
					{{#if this.noCues}}
						<CanonStatus
							class="sc-warning"
							@text="Không tìm thấy đoạn phụ đề."
							@tone="warn"
							@row={{true}}
						/>
					{{/if}}
					{{#if this.output}}
						<CanonCodeBlock
							class="sc-code"
							aria-label="Phụ đề đã chuyển đổi"
							@code={{this.output}}
							@maxHeight={{420}}
						/>
						<CanonButton
							class="sc-download"
							@kind="primary"
							@text={{this.downloadText}}
							@icon={{Save}}
							@iconStyle="oversized"
							@onClick={{this.download}}
						/>
					{{else}}
						{{#unless this.noCues}}
							<CanonEmptyRow
								@text="Không có dữ liệu"
							/>
						{{/unless}}
					{{/if}}
				</CanonRows>
			</:main>
		</CanonSplit>
	</template>
}

