import Component from '@glimmer/component';
import { tracked } from '@glimmer/tracking';
import { fn } from '@ember/helper';
import { service } from '@ember/service';
import type Owner from '@ember/owner';
import CanonButton from 'hackvncanon/components/canon-button';
import CanonCanvas from 'hackvncanon/components/canon-canvas';
import CanonEmptyRow from 'hackvncanon/components/canon-empty-row';
import CanonGrid from 'hackvncanon/components/canon-grid';
import CanonHeading from 'hackvncanon/components/canon-heading';
import CanonRows from 'hackvncanon/components/canon-rows';
import CanonSplit from 'hackvncanon/components/canon-split';
import CanonStatus from 'hackvncanon/components/canon-status';
import CanonTextCell from 'hackvncanon/components/canon-text-cell';
import CanonValueLine from 'hackvncanon/components/canon-value-line';
import type CanonToastService from 'hackvncanon/services/canon-toast';
import { IconSvg } from 'hack-vn/components/icon';
import Picture from 'hack-vn/components/tools/regex-tester/picture';
import {
	matchesHeading,
	matchLines,
	runRegex,
	type RegexOutcome,
} from 'hack-vn/components/tools/regex-tester/regex';
import './regex-tester/regex-tester.css';

const typingDelay = 400;
const timeLimit = 400;

const WORKER_SOURCE = `const run = ${runRegex.toString()};
self.onmessage = (event) => {
	const { seq, pattern, flags, text } = event.data;
	self.postMessage({ seq, outcome: run(pattern, flags, text) });
};`;

const flagOptions = [
	{ flag: 'g', label: 'Toàn cục' },
	{ flag: 'i', label: 'Không phân biệt hoa thường' },
	{ flag: 'm', label: 'Nhiều dòng' },
	{ flag: 's', label: 'Dấu chấm khớp mọi ký tự' },
];

const presets = [
	{
		name: 'Email',
		pattern: '[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}',
	},
	{ name: 'URL', pattern: 'https?://[^\\s]+' },
	{ name: 'Điện thoại', pattern: '\\+?[\\d\\s()-]{7,}' },
	{ name: 'Ngày', pattern: '\\d{1,4}[-/.]\\d{1,2}[-/.]\\d{1,4}' },
];

const samplePattern = String.raw`([\w.]+)@([\w-]+\.\w+)`;
const sampleText = `Ruby <huy@hack.vn> filed this on 2026-09-25, cc bob.smith@example.org.
Call +44 20 7946 0958 or visit https://hack.vn/regex-tester today.
Invoice #4471 is due 2026-10-01; support@example.org has a copy.`;

const CopyIcon = <template><IconSvg @name="copy" /></template>;

export default class RegexTester extends Component {
	@service('canon-toast') declare toast: CanonToastService;

	@tracked pattern = '';
	@tracked flags = 'g';
	@tracked text = '';
	@tracked outcome: RegexOutcome = { kind: 'empty' };
	@tracked shownText = '';
	@tracked pictureHeight?: number;

	#worker?: Worker;
	#workerUrl?: string;
	#seq = 0;
	#sentText = '';
	#runTimer?: number;
	#typingTimer?: number;

	constructor(owner: Owner, args: object) {
		super(owner, args);
		const query = new URLSearchParams(window.location.search);
		const sample = query.has('regexSample');
		this.pattern =
			query.get('regexPattern') ??
			(sample ? samplePattern : '');
		this.flags = (query.get('regexFlags') ?? 'g').replace(
			/[^gims]/g,
			'',
		);
		this.text =
			query.get('regexText') ?? (sample ? sampleText : '');
		this.refresh();
	}

	willDestroy() {
		super.willDestroy();
		window.clearTimeout(this.#typingTimer);
		this.#stopWorker();
	}

	get flagCells() {
		return flagOptions.map((option) => ({
			...option,
			title: `${option.flag}  ${option.label}`,
			active: this.flags.includes(option.flag),
		}));
	}

	get presets() {
		return presets;
	}

	get error() {
		const { outcome } = this;
		if (outcome.kind === 'invalid') return outcome.message;
		if (outcome.kind === 'timedOut') return 'Biểu thức xử lý quá lâu';
		return undefined;
	}

	get matched() {
		const { outcome } = this;
		return outcome.kind === 'matched' && this.shownText
			? outcome
			: undefined;
	}

	get heading() {
		const { matched } = this;
		return matched
			? matchesHeading(
					matched.matches.length,
					matched.truncated,
				)
			: 'Kết quả khớp';
	}

	get lines() {
		const { matched } = this;
		return matched
			? matchLines(this.shownText, matched.matches)
			: [];
	}

	#stopWorker() {
		window.clearTimeout(this.#runTimer);
		this.#worker?.terminate();
		this.#worker = undefined;
		if (this.#workerUrl) URL.revokeObjectURL(this.#workerUrl);
		this.#workerUrl = undefined;
	}

	#ensureWorker(): Worker {
		if (this.#worker) return this.#worker;
		this.#workerUrl = URL.createObjectURL(
			new Blob([WORKER_SOURCE], { type: 'text/javascript' }),
		);
		const worker = new Worker(this.#workerUrl);
		worker.onmessage = (event: MessageEvent) => {
			const { seq, outcome } = event.data as {
				seq: number;
				outcome: RegexOutcome;
			};
			if (seq !== this.#seq) return;
			window.clearTimeout(this.#runTimer);
			this.shownText = this.#sentText;
			this.outcome = outcome;
		};
		this.#worker = worker;
		return worker;
	}

	refresh() {
		window.clearTimeout(this.#typingTimer);
		const seq = ++this.#seq;
		window.clearTimeout(this.#runTimer);
		if (!this.pattern) {
			this.shownText = this.text;
			this.outcome = { kind: 'empty' };
			return;
		}
		this.#sentText = this.text;
		this.#ensureWorker().postMessage({
			seq,
			pattern: this.pattern,
			flags: this.flags,
			text: this.text,
		});
		this.#runTimer = window.setTimeout(() => {
			if (seq !== this.#seq) return;
			this.#stopWorker();
			this.shownText = this.#sentText;
			this.outcome = { kind: 'timedOut' };
		}, timeLimit);
	}

	typePattern = (value: string) => {
		this.pattern = value;
		window.clearTimeout(this.#typingTimer);
		this.#typingTimer = window.setTimeout(
			() => this.refresh(),
			typingDelay,
		);
	};

	setText = (text: string) => {
		this.text = text;
		this.refresh();
	};

	toggle = (flag: string) => {
		this.flags = this.flags.includes(flag)
			? this.flags.replaceAll(flag, '')
			: this.flags + flag;
		this.refresh();
	};

	usePreset = (pattern: string) => {
		this.pattern = pattern;
		this.flags = 'g';
		this.refresh();
	};

	copyPattern = () =>
		void this.toast.copy(`/${this.pattern}/${this.flags}`);

	measured = (height: number) => {
		if (height + 2 !== this.pictureHeight)
			this.pictureHeight = height + 2;
	};

	<template>
		<CanonSplit
			class="regex-tester"
			@halves={{true}}
			@collapsesTo={{150}}
		>
			<:sidebar>
				<CanonCanvas @height={{this.pictureHeight}}>
					<Picture
						@text={{this.text}}
						@shownText={{this.shownText}}
						@onInput={{this.setText}}
						@outcome={{this.outcome}}
						@onHeight={{this.measured}}
					/>
				</CanonCanvas>
			</:sidebar>
			<:main>
				<CanonRows @framed={{true}}>
					<CanonHeading @text="Biểu thức" />
					<div class="rx-pattern">
						<label class="rx-pattern-cell">
							<span
								class="rx-slash"
								aria-hidden="true"
							>/</span>
							<CanonTextCell
								class="rx-pattern-field"
								@value={{this.pattern}}
								@placeholder="Biểu thức"
								@onChange={{this.typePattern}}
								aria-label="Biểu thức"
								autocomplete="off"
								autocapitalize="off"
								spellcheck="false"
							/>
							<span
								class="rx-slash"
								aria-hidden="true"
							>/</span>
							<span
								class="rx-pattern-flags"
							>{{this.flags}}</span>
						</label>
						<CanonButton
							@kind="cell"
							@icon={{CopyIcon}}
							@label="Sao chép biểu thức"
							@onClick={{this.copyPattern}}
						/>
					</div>
					{{#if this.error}}
						<CanonStatus
							@text={{this.error}}
							@tone="warn"
							@row={{true}}
						/>
					{{/if}}
					<CanonHeading @text="Tùy chọn" />
					<CanonGrid
						class="rx-flags"
						@columns={{2}}
					>
						{{#each
							this.flagCells
							as |cell|
						}}
							<CanonButton
								@kind="segment"
								@text={{cell.title}}
								@selected={{cell.active}}
								@onClick={{fn
									this.toggle
									cell.flag
								}}
								aria-pressed={{if
									cell.active
									"true"
									"false"
								}}
							/>
						{{/each}}
					</CanonGrid>
					<CanonHeading @text="Mẫu" />
					<CanonGrid @columns={{4}}>
						{{#each
							this.presets
							as |preset|
						}}
							<CanonButton
								@kind="cell"
								@text={{preset.name}}
								@onClick={{fn
									this.usePreset
									preset.pattern
								}}
							/>
						{{/each}}
					</CanonGrid>
				</CanonRows>
				<CanonRows @framed={{true}}>
					<CanonHeading @text={{this.heading}} />
					{{#each
						this.lines key="@index"
						as |line|
					}}
						<CanonValueLine
							class="rx-line rx-line--{{line.tint}}"
							@layout="numbered"
							@wraps={{true}}
							@label={{line.label}}
							@value={{line.value}}
						/>
					{{else}}
						<CanonEmptyRow @text="Chưa có kết quả" />
					{{/each}}
				</CanonRows>
			</:main>
		</CanonSplit>
	</template>
}

