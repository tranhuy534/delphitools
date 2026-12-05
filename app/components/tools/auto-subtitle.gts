import Component from '@glimmer/component';
import { cached, tracked } from '@glimmer/tracking';
import { fn } from '@ember/helper';
import { on } from '@ember/modifier';
import type Owner from '@ember/owner';
import { service } from '@ember/service';
import CanonBar from 'hackvncanon/components/canon-bar';
import CanonButton from 'hackvncanon/components/canon-button';
import CanonCanvas from 'hackvncanon/components/canon-canvas';
import CanonDialog from 'hackvncanon/components/canon-dialog';
import CanonDropZone from 'hackvncanon/components/canon-drop-zone';
import CanonGrid from 'hackvncanon/components/canon-grid';
import CanonHeading from 'hackvncanon/components/canon-heading';
import CanonLoader from 'hackvncanon/components/canon-loader';
import CanonPopover from 'hackvncanon/components/canon-popover';
import CanonRow from 'hackvncanon/components/canon-row';
import CanonRows from 'hackvncanon/components/canon-rows';
import CanonSegmented from 'hackvncanon/components/canon-segmented';
import CanonSplit from 'hackvncanon/components/canon-split';
import CanonStatus from 'hackvncanon/components/canon-status';
import type CanonToastService from 'hackvncanon/services/canon-toast';
import { IconSvg } from 'hack-vn/components/icon';
import BrandWordmark from 'hack-vn/components/brand-wordmark';
import CueRow from 'hack-vn/components/tools/media/cue-row';
import { peakBuckets } from 'hack-vn/components/tools/media/frames';
import LanguagePick from 'hack-vn/components/tools/auto-subtitle/language-pick';
import Picture from 'hack-vn/components/tools/auto-subtitle/picture';
import {
	MIME,
	altered,
	failure,
	output,
	outputName,
	stats,
	type Failure,
} from 'hack-vn/components/tools/auto-subtitle/result';
import filePaste, { matchesAccept } from 'hack-vn/modifiers/file-paste';
import {
	audioContext,
	channelsOf,
	extractPeaks,
	type WaveformPeaks,
} from 'hack-vn/lib/audio';
import { downloadText } from 'hack-vn/lib/download';
import { downloadIcon, passAlong } from 'hack-vn/lib/flow-hooks';
import {
	parseSubtitles,
	type Cue,
	type SubtitleFormat,
} from 'hack-vn/lib/subtitles';
import {
	AUDIO_ACCEPT,
	VIDEO_ACCEPT,
	acceptAttr,
} from 'hack-vn/lib/tools';
import { MODELS, transcribe, type Mode } from 'hack-vn/lib/transcribe';
import { bandHeight } from 'hack-vn/components/tools/media/strips';
import './media/media.css';
import './auto-subtitle/auto-subtitle.css';

const ACCEPT = acceptAttr([...AUDIO_ACCEPT, ...VIDEO_ACCEPT]);
const FORMATS: SubtitleFormat[] = ['srt', 'vtt'];
const FORMAT_LABELS = ['SRT', 'VTT'];
const MODES: Mode[] = ['fast', 'reasonable', 'accurate'];
const MODE_LABELS = ['Nhanh', 'Cân bằng', 'Thử nghiệm'];

const DROP_TITLE = 'Thả tệp âm thanh hoặc video vào đây';
const FAILURES: Record<Exclude<Failure, ''>, string> = {
	decode: 'Không thể đọc tệp này. Hãy thử WAV hoặc MP4',
	webgpu: 'Cần WebGPU để chạy',
	generic: 'Không thể chuyển lời nói thành văn bản. Hãy thử lại',
};
const EXPERIMENTAL_WARNING =
	'Chế độ này sẽ tải xuống 760 MB tệp mô hình và cần máy tính cấu hình khá mạnh. Bạn có muốn tiếp tục không?';

const Wave = <template><IconSvg @name="audio-waveform" /></template>;
const Trash = <template><IconSvg @name="trash-2" /></template>;
const Captions = <template><IconSvg @name="captions" /></template>;
const Cancel = <template><IconSvg @name="x" /></template>;
const Info = <template><IconSvg @name="info" /></template>;
const Copy = <template><IconSvg @name="copy" /></template>;
const Save = <template><IconSvg @name={{(downloadIcon)}} /></template>;

const keepPaste = (event: Event) => event.stopPropagation();

const device = () =>
	typeof navigator !== 'undefined' && 'gpu' in navigator
		? 'webgpu'
		: 'wasm';

const MODEL_ROWS = MODES.map((id, index) => ({
	label: MODE_LABELS[index]!,
	name: MODELS[id].name,
	href: `https://huggingface.co/${MODELS[id].model}`,
	size: `${MODELS[id].sizeMb[device()]} MB`,
}));

const flag = (query: URLSearchParams, key: string) => {
	const value = Number(query.get(key));
	return query.has(key) && Number.isInteger(value) ? value : undefined;
};

export default class AutoSubtitleTool extends Component {
	@service('canon-toast') declare toast: CanonToastService;

	@tracked file: File | null = null;
	@tracked peaks: WaveformPeaks | null = null;
	@tracked duration = 0;
	@tracked detail = '';
	@tracked mode: Mode = 'reasonable';
	@tracked language = '';
	@tracked target: SubtitleFormat = 'srt';
	@tracked busy = false;
	@tracked percent = 0;
	@tracked problem: Failure = '';
	@tracked cues: Cue[] = [];
	@tracked original: Cue[] = [];
	@tracked finished = false;
	@tracked warning = false;
	@tracked refused = 0;

	#token = 0;
	#scan = 0;
	#experimentalOk = false;

	constructor(owner: Owner, args: object) {
		super(owner, args);
		const query = new URLSearchParams(window.location.search);
		const mode = MODES[flag(query, 'asMode') ?? -1];
		if (mode) this.mode = mode;
		const format = FORMATS[flag(query, 'asFormat') ?? -1];
		if (format) this.target = format;
		const cues = parseSubtitles(query.get('asCues') ?? '');
		if (cues.length) {
			this.cues = cues;
			this.original = cues;
			this.finished = true;
		}
		this.warning = query.get('asOffer') === 'yes';
		const sample = query.get('asSample');
		if (sample?.startsWith('/') && !sample.startsWith('//'))
			void this.#fetchSample(sample);
	}

	async #fetchSample(url: string) {
		const response = await fetch(url).catch(() => null);
		if (!response?.ok || this.isDestroying) return;
		const blob = await response.blob();
		const name = url.split('/').pop() || 'audio';
		this.#open(new File([blob], name, { type: blob.type }), false);
	}

	willDestroy() {
		super.willDestroy();
		this.#token++;
		this.#scan++;
	}

	get fileName() {
		return this.file?.name ?? '';
	}

	get modeIndex() {
		return MODES.indexOf(this.mode);
	}

	get formatIndex() {
		return FORMATS.indexOf(this.target);
	}

	get modeKeys() {
		return [this.refused];
	}

	get model() {
		return MODEL_ROWS[this.modeIndex]!;
	}

	get unready() {
		return !this.file || this.busy;
	}

	get showsResult() {
		return this.busy || this.finished;
	}

	get hasCues() {
		return this.cues.length > 0;
	}

	get noCues() {
		return this.finished && !this.busy && !this.hasCues;
	}

	get downloading() {
		return this.percent > 0 && this.percent < 100;
	}

	get status() {
		return this.downloading
			? `Đang tải xuống… ${this.percent}%`
			: 'Đang chép lời…';
	}

	get share() {
		return this.percent / 100;
	}

	get problemText() {
		return this.problem ? FAILURES[this.problem] : '';
	}

	@cached
	get output() {
		return output(this.cues, this.target);
	}

	get stats() {
		return stats(this.cues);
	}

	get figure() {
		if (this.busy)
			return this.downloading ? String(this.percent) : '';
		return this.hasCues ? String(this.cues.length) : '';
	}

	get unit() {
		return this.busy ? '%' : 'đoạn';
	}

	get pictureLabel() {
		return this.stats || this.fileName;
	}

	get downloadText() {
		return passAlong('Tải xuống');
	}

	isAltered = (cue: Cue, index: number) =>
		altered(this.original, cue, index);

	#reset() {
		this.#token++;
		this.busy = false;
		this.percent = 0;
		this.problem = '';
		this.cues = [];
		this.original = [];
		this.finished = false;
	}

	#open(file: File, reset = true) {
		if (reset) this.#reset();
		this.file = file;
		this.peaks = null;
		this.duration = 0;
		this.detail = '';
		void this.#decode(file, ++this.#scan);
	}

	load = (file: File) => this.#open(file);

	loadFiles = (files: File[]) => {
		if (files[0]) this.load(files[0]);
	};

	async #decode(file: File, scan: number) {
		try {
			const buffer = await audioContext().decodeAudioData(
				await file.arrayBuffer(),
			);
			if (scan !== this.#scan) return;
			this.peaks = extractPeaks(
				channelsOf(buffer),
				peakBuckets,
			);
			this.duration = buffer.duration;
			this.detail = `${buffer.duration.toFixed(2)} s · ${buffer.sampleRate} Hz · ${buffer.numberOfChannels} ch`;
		} catch {
			// no waveform; the run reports what it cannot read
		}
	}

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
		this.load(file);
	};

	clear = () => {
		this.#reset();
		this.#scan++;
		this.file = null;
		this.peaks = null;
		this.duration = 0;
		this.detail = '';
	};

	pickMode = (index: number) => {
		const mode = MODES[index];
		if (!mode) return;
		if (mode === 'accurate' && !this.#experimentalOk) {
			this.warning = true;
			return;
		}
		this.mode = mode;
		this.problem = '';
	};

	closeWarning = (returnValue: string) => {
		this.warning = false;
		if (returnValue !== 'confirm') {
			this.refused++;
			return;
		}
		this.#experimentalOk = true;
		this.mode = 'accurate';
		this.problem = '';
	};

	setLanguage = (code: string) => {
		this.language = code;
	};

	pickFormat = (index: number) => {
		this.target = FORMATS[index] ?? 'srt';
	};

	run = () => void this.#run();

	async #run() {
		const file = this.file;
		if (!file || this.busy) return;
		this.#reset();
		const token = this.#token;
		this.busy = true;
		try {
			const cues = await transcribe(file, {
				mode: this.mode,
				language: this.language || undefined,
				onProgress: (p) => {
					if (token === this.#token)
						this.percent = p;
				},
			});
			if (token !== this.#token) return;
			this.cues = cues;
			this.original = cues;
			this.finished = true;
		} catch (error) {
			if (token !== this.#token) return;
			console.error('Transcription failed:', error);
			this.problem = failure(error);
		} finally {
			if (token === this.#token) {
				this.busy = false;
				this.percent = 0;
			}
		}
	}

	// ponytail: drops the run; a model download in flight keeps going in the background
	cancel = () => this.#reset();

	editCue = (index: number, cue: Cue) => {
		const next = this.cues.slice();
		next[index] = cue;
		this.cues = next;
	};

	copy = () => void this.toast.copy(this.output);

	download = () => {
		if (!this.output) return;
		downloadText(
			this.output,
			outputName(this.fileName, this.target),
			MIME[this.target],
		);
	};

	<template>
		<CanonSplit
			class="auto-subtitle"
			@collapsesTo={{72}}
			@mainLeadsStacked={{true}}
			@footerHidden={{if this.hasCues false true}}
			{{filePaste this.load accept=ACCEPT}}
			{{on "dragover" this.allowDrop}}
			{{on "drop" this.dropAnywhere}}
		>
			<:banner>
				<CanonCanvas
					@height={{bandHeight}}
					@background="var(--canon-muted)"
				>
					<Picture
						@peaks={{this.peaks}}
						@duration={{this.duration}}
						@cues={{this.cues}}
						@done={{this.finished}}
						@figure={{this.figure}}
						@unit={{this.unit}}
						@label={{this.pictureLabel}}
					/>
				</CanonCanvas>
			</:banner>
			<:sidebar>
				<CanonRows class="as-controls" @framed={{true}}>
					<CanonHeading @text="Mô hình" />
					{{#each this.modeKeys key="@identity"}}
						<CanonSegmented
							class="as-mode"
							aria-label="Mô hình"
							@items={{MODE_LABELS}}
							@selected={{this.modeIndex}}
							@disabled={{this.busy}}
							@onChange={{this.pickMode}}
						/>
					{{/each}}
					<CanonRow
						class="as-model"
						@title={{this.model.name}}
						@detail={{this.model.size}}
						@form="flush"
					>
						<CanonPopover
							class="as-models"
							@placement="bottom-end"
						>
							<:trigger as |p|>
								<CanonButton
									class="as-models-open"
									@kind="cell"
									@label="Các mô hình được sử dụng"
									@icon={{Info}}
									{{p.trigger}}
								/>
							</:trigger>
							<:content>
								<CanonRows
									class="as-models-panel"
									role="dialog"
									aria-label="Các mô hình được sử dụng"
									@framed={{true}}
								>
									{{#each
										MODEL_ROWS
										as |row|
									}}
										<CanonRow
											class="as-models-row"
											@title={{row.label}}
											@detail={{row.size}}
										>
											<a
												class="as-models-link"
												href={{row.href}}
												target="_blank"
												rel="noopener noreferrer"
											>{{row.name}}</a>
										</CanonRow>
									{{/each}}
									<CanonStatus
										@text="Chế độ thử nghiệm cần WebGPU"
										@tone="muted"
										@row={{true}}
									/>
								</CanonRows>
							</:content>
						</CanonPopover>
					</CanonRow>
					<CanonHeading @text="Ngôn ngữ" />
					<LanguagePick
						@value={{this.language}}
						@disabled={{this.busy}}
						@onChange={{this.setLanguage}}
					/>
					<CanonHeading @text="Định dạng" />
					<CanonSegmented
						class="as-format"
						aria-label="Định dạng"
						@items={{FORMAT_LABELS}}
						@selected={{this.formatIndex}}
						@disabled={{this.busy}}
						@onChange={{this.pickFormat}}
					/>
					<CanonButton
						class="as-run"
						@kind="primary"
						@text="Chuyển thành chữ"
						@icon={{Captions}}
						@iconStyle="oversized"
						@disabled={{this.unready}}
						@onClick={{this.run}}
					/>
					{{#if this.problemText}}
						<CanonStatus
							class="as-problem"
							role="alert"
							@text={{this.problemText}}
							@tone="warn"
							@row={{true}}
						/>
					{{/if}}
				</CanonRows>
				<CanonDialog
					class="as-warning"
					@open={{this.warning}}
					@message={{EXPERIMENTAL_WARNING}}
					@onClose={{this.closeWarning}}
					aria-label="Chế độ thử nghiệm"
				>
					<:header>
						<BrandWordmark
							class="as-warning-art"
							aria-hidden="true"
						/>
					</:header>
					<:footer as |close|>
						<CanonButton
							class="as-warning-cancel"
							@text="Hủy"
							@onClick={{fn
								close
								"cancel"
							}}
						/>
						<CanonButton
							class="as-warning-proceed"
							@kind="primary"
							@text="Tiếp tục"
							@onClick={{fn
								close
								"confirm"
							}}
						/>
					</:footer>
				</CanonDialog>
			</:sidebar>
			<:main>
				<CanonRows class="as-source" @framed={{true}}>
					<CanonHeading @text="Nguồn" />
					{{#if this.file}}
						<CanonRow
							class="as-file"
							@title={{this.fileName}}
							@detail={{this.detail}}
							@form="flush"
						>
							<CanonButton
								class="as-clear"
								@kind="cell"
								@text="Xóa"
								@icon={{Trash}}
								@onClick={{this.clear}}
							/>
						</CanonRow>
					{{else}}
						<CanonDropZone
							class="as-drop"
							@prompt={{DROP_TITLE}}
							@icon={{Wave}}
							@accept={{ACCEPT}}
							@paste={{false}}
							@onFiles={{this.loadFiles}}
							{{on "paste" keepPaste}}
						/>
					{{/if}}
				</CanonRows>
				{{#if this.showsResult}}
					<CanonRows
						class="as-result"
						@framed={{true}}
					>
						<CanonHeading
							@text="Phụ đề"
						/>
						{{#if this.busy}}
							<CanonRow
								class="as-busy"
								@title={{this.status}}
							>
								<span
									class="as-busy-cell"
								>
									<CanonLoader
										@cell={{5}}
										@gap={{1}}
									/>
									{{#if
										this.downloading
									}}
										<span
											role="status"
										>{{this.percent}}%</span>
									{{/if}}
								</span>
							</CanonRow>
							{{#if this.downloading}}
								<CanonBar
									class="as-bar"
									role="progressbar"
									aria-label="Tiến độ"
									aria-valuemin="0"
									aria-valuemax="100"
									aria-valuenow={{this.percent}}
									@share={{this.share}}
								/>
							{{/if}}
							<CanonButton
								class="as-cancel"
								@text="Hủy"
								@icon={{Cancel}}
								@onClick={{this.cancel}}
							/>
						{{else if this.noCues}}
							<CanonStatus
								class="as-empty"
								@text="Không tìm thấy đoạn phụ đề."
								@tone="warn"
								@row={{true}}
							/>
						{{else}}
							<CanonRow
								class="as-stats"
								@title={{this.stats}}
							/>
							{{#each
								this.cues
								key="@index"
								as |cue index|
							}}
								<CueRow
									@index={{index}}
									@cue={{cue}}
									@editable={{true}}
									@marked={{this.isAltered
										cue
										index
									}}
									@onChange={{fn
										this.editCue
										index
									}}
								/>
							{{/each}}
						{{/if}}
					</CanonRows>
				{{/if}}
			</:main>
			<:footer>
				<CanonGrid class="as-actions">
					<CanonButton
						class="as-copy"
						aria-label="Sao chép phụ đề"
						@text="Sao chép"
						@icon={{Copy}}
						@onClick={{this.copy}}
					/>
					<CanonButton
						class="as-download"
						@kind="primary"
						@text={{this.downloadText}}
						@icon={{Save}}
						@onClick={{this.download}}
					/>
				</CanonGrid>
			</:footer>
		</CanonSplit>
	</template>
}

