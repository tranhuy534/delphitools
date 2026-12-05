import Component from '@glimmer/component';
import { cached, tracked } from '@glimmer/tracking';
import { fn } from '@ember/helper';
import { on } from '@ember/modifier';
import type Owner from '@ember/owner';
import CanonButton from 'hackvncanon/components/canon-button';
import CanonCanvas from 'hackvncanon/components/canon-canvas';
import CanonGrid from 'hackvncanon/components/canon-grid';
import CanonLoader from 'hackvncanon/components/canon-loader';
import CanonRow from 'hackvncanon/components/canon-row';
import CanonRows from 'hackvncanon/components/canon-rows';
import CanonSegmented from 'hackvncanon/components/canon-segmented';
import CanonSplit from 'hackvncanon/components/canon-split';
import CanonStatus from 'hackvncanon/components/canon-status';
import CanonTiles from 'hackvncanon/components/canon-tiles';
import CanonTooltip from 'hackvncanon/components/canon-tooltip';
import { IconSvg } from 'hack-vn/components/icon';
import { exportGloss } from 'hack-vn/components/tools/shavian-transliterator/export';
import {
	alphabet,
	carryEdits,
	editWord,
	inserting,
	isGuess,
	markers,
	piecesOf,
	removing,
	soundOf,
	swapping,
	tilesOf,
	withMarker,
	type Marker,
} from 'hack-vn/components/tools/shavian-transliterator/gloss';
import GlossEditor, {
	collapsedHeight,
} from 'hack-vn/components/tools/text-tool/gloss-editor';
import type { Sound } from 'hack-vn/components/tools/text-tool/gloss-pieces';
import ShavianKeypad, {
	ShavianField,
} from 'hack-vn/components/tools/shavian-transliterator/keypad';
import { modifier } from 'ember-modifier';
import GlossWord, {
	type WordLetter,
} from 'hack-vn/components/tools/text-tool/gloss-word';
import Result from 'hack-vn/components/tools/text-tool/result';
import { downloadIcon, passAlong } from 'hack-vn/lib/flow-hooks';
import type { Alternative } from 'hack-vn/lib/shavian/alternatives';
import {
	loadCoreDictionary,
	loadFullDictionary,
} from 'hack-vn/lib/shavian/dictionary';
import { getShavianLetter } from 'hack-vn/lib/shavian/phoneme-map';
import { reverseIndex, toLatin } from 'hack-vn/lib/shavian/reverse';
import {
	glossToText,
	markerPrefix,
	reResolveTokens,
	setCoreDictionary,
	setFullDictionary,
	tokenise,
	type Dictionary,
	type GlossToken,
} from 'hack-vn/lib/shavian/transliterate';
import './shavian-transliterator/shavian-transliterator.css';

const defaultText = 'Mankind, be vigilant; we loved you.';
const reverseHeight = 320;
const join = (words: string[]) => words.join(', ');
const directions = ['Sang chữ Shavian', 'Sang tiếng Anh'];
const coreOnlyStatus =
	'Chỉ có từ điển cơ bản; các từ ít gặp được ước đoán';
const markerTip =
	'Dấu chấm tên riêng · đánh dấu danh từ riêng. Dấu tròn viết tắt ⸰ dùng cho chữ viết tắt đọc từng chữ (như FBI); dấu cung viết tắt ꤮ dùng cho từ viết tắt đọc thành từ (như NASA).';

type DictStatus = 'loading-core' | 'loading-full' | 'core-only' | 'ready';

const InfoIcon = <template><IconSvg @name="info" /></template>;
const DownloadIcon = <template><IconSvg @name={{(downloadIcon)}} /></template>;

export default class ShavianTransliterator extends Component {
	@tracked input = defaultText;
	@tracked tokens: GlossToken[] = [];
	@tracked dictStatus: DictStatus = 'loading-core';
	@tracked selected: number | null = null;
	@tracked pictureHeight = 320;
	@tracked reverse = false;
	@tracked field: HTMLTextAreaElement | null = null;
	@tracked shavianInput = '';
	@tracked picks: ReadonlyMap<number, number> = new Map();
	@tracked dictionaries: [Dictionary, Dictionary] | null = null;

	constructor(owner: Owner, args: object) {
		super(owner, args);
		const text = new URLSearchParams(window.location.search).get(
			'shavianText',
		);
		if (text !== null) this.input = text;
		void this.#loadDictionaries();
	}

	async #loadDictionaries() {
		const core = await loadCoreDictionary();
		if (this.isDestroyed) return;
		setCoreDictionary(core);
		this.dictionaries = [core, core];
		this.dictStatus = 'loading-full';
		this.tokens = tokenise(this.input);
		this.#launch();
		try {
			const full = await loadFullDictionary();
			if (this.isDestroyed) return;
			setFullDictionary(full);
			this.dictionaries = [core, full];
			this.tokens = reResolveTokens(this.tokens);
			this.dictStatus = 'ready';
		} catch (error) {
			console.error(
				'shavian full dictionary failed to load:',
				error,
			);
			if (!this.isDestroyed) this.dictStatus = 'core-only';
		}
	}

	#launch() {
		const query = new URLSearchParams(window.location.search);
		const word = Number(query.get('shavianWord'));
		const slot = this.tokens
			.flatMap((t, i) => (t.gloss ? [i] : []))
			.at(word - 1);
		if (!word || slot === undefined) return;
		this.selected = slot;
		if (query.has('shavianMarker'))
			this.setMarker(Number(query.get('shavianMarker')) % 4);
		const first = this.word?.phonemes[0]?.alternatives[0];
		if (query.has('shavianSwap') && first) this.#swap(0, first);
	}

	get loadingDetail() {
		return this.dictStatus === 'loading-core'
			? 'Loading dictionary…'
			: this.dictStatus === 'loading-full'
				? 'Loading full dictionary…'
				: undefined;
	}

	get coreOnly() {
		return this.dictStatus === 'core-only';
	}

	get coreOnlyStatus() {
		return coreOnlyStatus;
	}

	get markerTip() {
		return markerTip;
	}

	get markerTitles() {
		return markers.map((m) => m.label);
	}

	get words() {
		return this.tokens.filter((t) => t.gloss);
	}

	get text() {
		return this.words.length ? glossToText(this.tokens) : '';
	}

	get tiles() {
		return tilesOf(this.tokens);
	}

	get word() {
		return this.selected === null
			? undefined
			: this.tokens[this.selected]?.gloss;
	}

	get wordIpa() {
		return `/${this.word?.ipa ?? ''}/`;
	}

	get markerIndex() {
		const marker = this.word?.marker;
		return markers.findIndex((m) => m.marker === marker);
	}

	get exportText() {
		return passAlong('Xuất bản diễn giải');
	}

	get pieces() {
		return piecesOf(this.input, this.tokens);
	}

	@cached
	get letters(): WordLetter[] {
		const count = this.word?.phonemes.length ?? 0;
		const letterOf = (sound: Sound) => ({
			shavian: sound.glyph,
			ipa: sound.ipa,
		});
		return (this.word?.phonemes ?? []).map((phoneme, at) => ({
			key: `${this.selected}-${at}-${phoneme.shavian}`,
			sound: {
				glyph: phoneme.shavian,
				name:
					getShavianLetter(phoneme.shavian)
						?.name ?? '',
				ipa: phoneme.ipa,
			},
			alternatives: phoneme.alternatives.map(soundOf),
			edits: {
				pick: (sound: Sound) =>
					this.#swap(at, letterOf(sound)),
				insert: (after: boolean, sound: Sound) =>
					this.#edit((w) =>
						inserting(
							w,
							after ? at + 1 : at,
							letterOf(sound),
						),
					),
				remove:
					count > 1
						? () =>
								this.#edit(
									(w) =>
										removing(
											w,
											at,
										),
								)
						: undefined,
			},
		}));
	}

	@cached
	get runs() {
		return this.tokens.map((token) => {
			const { gloss } = token;
			return {
				marker: gloss ? markerPrefix(gloss.marker) : '',
				text: gloss
					? gloss.phonemes
							.map((p) => p.shavian)
							.join('')
					: token.value,
				guess: gloss ? isGuess(gloss) : false,
			};
		});
	}

	#edit(edit: Parameters<typeof editWord>[2]) {
		if (this.selected === null) return;
		this.tokens = editWord(this.tokens, this.selected, edit);
	}

	#swap(at: number, alternative: Pick<Alternative, 'shavian' | 'ipa'>) {
		this.#edit((w) => swapping(w, at, alternative));
	}

	@cached
	get reverseIndex() {
		return this.dictionaries && reverseIndex(...this.dictionaries);
	}

	get latin() {
		const index = this.reverseIndex;
		return index
			? toLatin(this.shavianInput, index, this.picks).map(
					(token, at) => ({
						...token,
						at,
						choice:
							token.candidates
								.length > 1,
						unknown:
							token.latin ===
								token.source &&
							!token.candidates
								.length &&
							/\p{Script=Shavian}/u.test(
								token.source,
							),
					}),
				)
			: [];
	}

	get latinText() {
		return this.latin.map((token) => token.latin).join('');
	}

	get direction() {
		return this.reverse ? 1 : 0;
	}

	setDirection = (index: number) => {
		this.reverse = index === 1;
		this.selected = null;
		if (this.reverse && !this.shavianInput)
			this.shavianInput = this.text;
	};

	shavianField = modifier((element: HTMLTextAreaElement) => {
		this.field = element;
		return () => (this.field = null);
	});

	typedShavian = (event: Event) =>
		this.setShavian((event.target as HTMLTextAreaElement).value);

	setShavian = (text: string) => {
		this.shavianInput = text;
		// ponytail: picks are by position, so an edit drops them
		this.picks = new Map();
	};

	nextPick = (at: number) => {
		this.picks = new Map(this.picks).set(
			at,
			(this.picks.get(at) ?? 0) + 1,
		);
	};

	setInput = (text: string) => {
		this.input = text;
		this.selected = null;
		if (this.dictStatus !== 'loading-core')
			this.tokens = carryEdits(this.tokens, tokenise(text));
	};

	pick = (index: number) => {
		this.selected = this.selected === index ? null : index;
	};

	close = () => {
		this.selected = null;
	};

	setMarker = (index: number) => {
		const marker: Marker | undefined = markers[index]?.marker;
		if (marker) this.#edit((w) => withMarker(w, marker));
	};

	measured = (height: number) => {
		if (height + 2 !== this.pictureHeight)
			this.pictureHeight = height + 2;
	};

	exportImage = () => void exportGloss(this.tokens);

	<template>
		<CanonSplit
			class="shavian-transliterator"
			@halves={{true}}
			@collapsesTo={{collapsedHeight}}
		>
			<:sidebar>
				{{#if this.reverse}}
					<CanonCanvas @height={{reverseHeight}}>
						<ShavianField
							@text={{this.shavianInput}}
							@onInput={{this.typedShavian}}
							{{this.shavianField}}
						/>
					</CanonCanvas>
				{{else}}
					<CanonCanvas
						@height={{this.pictureHeight}}
					>
						<GlossEditor
							@text={{this.input}}
							@pieces={{this.pieces}}
							@selected={{this.selected}}
							@onInput={{this.setInput}}
							@onWord={{this.pick}}
							@onHeight={{this.measured}}
						/>
					</CanonCanvas>
				{{/if}}
			</:sidebar>
			<:main>
				<CanonRows @framed={{true}}>
					<CanonSegmented
						aria-label="Chiều chuyển đổi"
						@items={{directions}}
						@selected={{this.direction}}
						@onChange={{this.setDirection}}
					/>
				</CanonRows>
				{{#if this.reverse}}
					<ShavianKeypad
						@field={{this.field}}
						@onInput={{this.setShavian}}
					/>
					<Result
						class="sh-result sh-result--latin"
						@heading="English"
						@text={{this.latinText}}
						@fileName="english.txt"
						@busy={{if
							this.loadingDetail
							true
							false
						}}
					>
						{{~#each
							this.latin key="at"
							as |token|
						~}}
							{{~#if
								token.choice
							~}}<button
									type="button"
									class="sh-pick"
									title={{join
										token.candidates
									}}
									{{on
										"click"
										(fn
											this.nextPick
											token.at
										)
									}}
								>{{token.latin}}</button>{{~else if
								token.unknown
							~}}<span
									class="sh-run--guess"
								>{{token.latin}}</span>{{~else~}}{{token.latin}}{{~/if~}}
						{{~/each~}}
					</Result>
				{{else}}
					{{#if this.word}}
						<GlossWord
							@latin={{this.word.latin}}
							@detail={{this.wordIpa}}
							@letters={{this.letters}}
							@alphabet={{alphabet}}
							@onClose={{this.close}}
						>
							<CanonRow
								@title="Dấu"
								@form="flush"
							>
								<CanonTooltip
									@text={{this.markerTip}}
									as |tip|
								>
									<CanonButton
										{{tip.trigger}}
										@kind="cell"
										@icon={{InfoIcon}}
										@label="Dấu"
									/>
								</CanonTooltip>
							</CanonRow>
							<CanonSegmented
								aria-label="Dấu"
								@items={{this.markerTitles}}
								@selected={{this.markerIndex}}
								@columns={{2}}
								@onChange={{this.setMarker}}
							/>
						</GlossWord>
					{{/if}}
					<Result
						class="sh-result"
						@heading="Shavian"
						@text={{this.text}}
						@fileName="shavian.txt"
						@busy={{if
							this.loadingDetail
							true
							false
						}}
					>
						<:default>
							{{~#each
								this.runs
								as |run|
							~}}
								<span
									class={{if
										run.guess
										"sh-run--guess"
									}}
								><span
										class="sh-run-marker"
									>{{run.marker}}</span>{{run.text}}</span>
							{{~/each~}}
						</:default>
						<:extra>
							{{#if
								this.loadingDetail
							}}
								<CanonRow
									class="sh-loading"
									@title="Đang tải"
									@detail={{this.loadingDetail}}
								>
									<CanonLoader
									/>
								</CanonRow>
							{{/if}}
							{{#if this.coreOnly}}
								<CanonStatus
									@text={{this.coreOnlyStatus}}
									@tone="warn"
									@row={{true}}
								/>
							{{/if}}
							{{#if
								this.words.length
							}}
								<div
									class="sh-legend"
								>
									<span
										class="sh-legend-item"
									><span
											class="sh-legend-mark"
										>·</span>
										Marked</span>
									<span
										class="sh-legend-item sh-run--guess"
									>Ước đoán</span>
								</div>
								<CanonGrid>
									<CanonButton
										class="sh-export"
										@text={{this.exportText}}
										@icon={{DownloadIcon}}
										@onClick={{this.exportImage}}
									/>
								</CanonGrid>
							{{/if}}
						</:extra>
					</Result>
					<CanonRows @framed={{true}}>
						<CanonTiles
							@items={{this.tiles}}
						/>
					</CanonRows>
				{{/if}}
			</:main>
		</CanonSplit>
	</template>
}

