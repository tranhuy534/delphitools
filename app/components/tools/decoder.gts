import Component from '@glimmer/component';
import { cached, tracked } from '@glimmer/tracking';
import { fn } from '@ember/helper';
import { service } from '@ember/service';
import type Owner from '@ember/owner';
import CanonButton from 'hackvncanon/components/canon-button';
import CanonCanvas from 'hackvncanon/components/canon-canvas';
import CanonEmptyRow from 'hackvncanon/components/canon-empty-row';
import CanonGrid from 'hackvncanon/components/canon-grid';
import CanonHeading from 'hackvncanon/components/canon-heading';
import CanonMenuCell from 'hackvncanon/components/canon-menu-cell';
import CanonNumberField from 'hackvncanon/components/canon-number-field';
import CanonRow from 'hackvncanon/components/canon-row';
import CanonRows from 'hackvncanon/components/canon-rows';
import CanonSegmented from 'hackvncanon/components/canon-segmented';
import CanonSplit from 'hackvncanon/components/canon-split';
import CanonStatus from 'hackvncanon/components/canon-status';
import CanonTextCell from 'hackvncanon/components/canon-text-cell';
import type CanonToastService from 'hackvncanon/services/canon-toast';
import { IconSvg } from 'hack-vn/components/icon';
import CandidateRow from 'hack-vn/components/tools/decoder/candidate';
import {
	AFFINE_COPRIMES,
	CIPHER_OPTIONS,
	SAMPLES,
	classifyAndDecode,
	runManual,
	type Candidate,
	type CipherId,
	type ManualParams,
} from 'hack-vn/components/tools/decoder/engine';
import Picture, {
	headHeight,
	stageHeight,
} from 'hack-vn/components/tools/decoder/picture';
import { caption } from 'hack-vn/components/tools/decoder/scene';
import Result from 'hack-vn/components/tools/text-tool/result';
import './decoder/decoder.css';

export {
	classifyAndDecode,
	englishLikeness,
} from 'hack-vn/components/tools/decoder/engine';

const modes = ['Tự giải mã', 'Thủ công'];
const directions = ['Giải mã', 'Mã hóa'];
const cipherIds = CIPHER_OPTIONS.map((option) => option.value);
const cipherLabels = CIPHER_OPTIONS.map((option) => option.label);
const coprimes = AFFINE_COPRIMES.map(String);
const collapsedHeight = headHeight + 88 + 4;
const emptyHeight = headHeight + 88 + stageHeight + 4;

const reference = [
	{
		title: 'Mật mã cổ điển (bảng chữ cái)',
		entries: [
			{
				name: 'Caesar',
				text: 'Dịch cố định theo bảng chữ cái (khóa: 1–25).',
			},
			{
				name: 'ROT13',
				text: 'Mật mã Caesar với độ dịch 13 (tự đảo ngược).',
			},
			{
				name: 'ROT47',
				text: 'Dịch 47 vị trí trong dải ASCII có thể in (33–126).',
			},
			{ name: 'Atbash', text: 'A↔Z, B↔Y, … (không cần khóa).' },
			{
				name: 'Vigenère',
				text: 'Dịch đa bảng chữ cái bằng khóa lặp.',
			},
			{
				name: 'Affine',
				text: 'y = (a·x + b) mod 26; a nguyên tố cùng nhau với 26.',
			},
			{
				name: 'Mật mã hàng rào',
				text: 'Hoán vị zíc zắc qua N hàng.',
			},
		],
	},
	{
		title: 'Mã quy ước',
		entries: [
			{
				name: 'Mã Morse',
				text: 'Gồm dấu chấm và gạch ngang; / dùng để ngăn cách từ.',
			},
			{ name: 'A1Z26', text: 'A=1, B=2, …, Z=26.' },
			{
				name: 'Mật mã Bacon',
				text: 'Mỗi chữ cái được biểu diễn bằng một nhóm A/B dài 5 bit.',
			},
		],
	},
	{
		title: 'Kiểu mã hóa',
		entries: [
			{
				name: 'Base64 / Base32 / Hex / Binary',
				text: 'Mã hóa ở cấp byte, không phải mật mã.',
			},
		],
	},
	{
		title: 'Không hỗ trợ',
		entries: [
			{
				name: '',
				text: 'Công cụ này không hỗ trợ Playfair, Hill, Enigma, phép thay thế đơn bảng chữ cái tùy chỉnh và hoán vị cột. Các phương pháp này cần thiết lập phức tạp (lưới 5×5, phép toán ma trận, dây nối rô-to hoặc bảng khóa riêng), nên phù hợp hơn với công cụ chuyên dụng.',
			},
		],
	},
];

const OpenIcon = <template><IconSvg @name="chevron-down" /></template>;
const CloseIcon = <template><IconSvg @name="chevron-up" /></template>;

const clampInt = (value: string | null, min: number, max: number) => {
	const n = Number(value ?? NaN);
	return Number.isInteger(n)
		? Math.min(Math.max(n, min), max)
		: undefined;
};

export default class Decoder extends Component {
	@service('canon-toast') declare toast: CanonToastService;

	@tracked input = '';
	@tracked manual = false;
	@tracked cipher: CipherId = 'caesar';
	@tracked encoding = false;
	@tracked caesarShift = 3;
	@tracked vigenereKey = '';
	@tracked affineA = 5;
	@tracked affineB = 8;
	@tracked rails = 3;
	@tracked referenceOpen = false;
	@tracked pictureHeight = emptyHeight;
	@tracked typing = false;

	constructor(owner: Owner, args: object) {
		super(owner, args);
		const query = new URLSearchParams(window.location.search);
		this.manual = query.get('cipherManual') === '1';
		const id = query.get('cipherId') as CipherId | null;
		if (id && cipherIds.includes(id)) this.cipher = id;
		this.encoding = query.get('cipherEncode') === '1';
		this.caesarShift =
			clampInt(query.get('cipherShift'), 1, 25) ?? 3;
		this.rails = clampInt(query.get('cipherRails'), 2, 10) ?? 3;
		this.vigenereKey = query.get('cipherKey') ?? '';
		this.referenceOpen = query.get('cipherReference') === '1';
		const sample = clampInt(
			query.get('cipherSample'),
			0,
			SAMPLES.length - 1,
		);
		this.input =
			query.get('cipherText') ??
			(sample === undefined ? '' : SAMPLES[sample]!.text);
	}

	get modes() {
		return modes;
	}

	get directions() {
		return directions;
	}

	get cipherLabels() {
		return cipherLabels;
	}

	get coprimes() {
		return coprimes;
	}

	get samples() {
		return SAMPLES;
	}

	get reference() {
		return reference;
	}

	get collapsesTo() {
		return this.typing ? Number.MAX_SAFE_INTEGER : collapsedHeight;
	}

	get cipherIndex() {
		return cipherIds.indexOf(this.cipher);
	}

	get affineIndex() {
		return Math.max(0, AFFINE_COPRIMES.indexOf(this.affineA));
	}

	get params(): ManualParams {
		return {
			caesarShift: this.caesarShift,
			vigenereKey: this.vigenereKey,
			affineA: this.affineA,
			affineB: this.affineB,
			rails: this.rails,
		};
	}

	get trimmed() {
		return this.input.trim();
	}

	@cached
	get candidates() {
		return this.manual ? [] : classifyAndDecode(this.input);
	}

	get outcome(): { text: string } | { error: string } {
		try {
			return {
				text: runManual(
					this.input,
					this.cipher,
					this.encoding,
					this.params,
				),
			};
		} catch (error) {
			return {
				error:
					error instanceof Error
						? error.message
						: 'Error',
			};
		}
	}

	get output() {
		const { outcome } = this;
		return 'text' in outcome ? outcome.text : '';
	}

	get error() {
		const { outcome } = this;
		return 'error' in outcome ? outcome.error : undefined;
	}

	get scene() {
		if (this.manual) {
			return {
				cipher: this.cipher,
				encode: this.encoding,
				params: this.params,
				input: this.input,
				output: this.output,
				...caption(this.cipher, this.params),
				score: undefined,
			};
		}
		const hero = this.candidates[0];
		if (!hero || !this.trimmed)
			return {
				cipher: 'caesar' as CipherId,
				encode: false,
				params: { ...this.params, vigenereKey: '' },
				input: '',
				output: '',
				name: 'Tự giải mã',
				detail: '',
				score: undefined,
			};
		return {
			cipher: hero.cipherId,
			encode: false,
			params: { ...this.params, ...hero.params },
			input: this.trimmed,
			output: hero.output,
			name: hero.cipher,
			detail: hero.detail,
			score: hero.score,
		};
	}

	setInput = (text: string) => (this.input = text);

	setTyping = (typing: boolean) => (this.typing = typing);

	measured = (height: number) => {
		if (height + 4 !== this.pictureHeight)
			this.pictureHeight = height + 4;
	};

	pickMode = (index: number) => (this.manual = index === 1);

	pickCipher = (index: number) => (this.cipher = cipherIds[index]!);

	pickDirection = (index: number) => (this.encoding = index === 1);

	setShift = (value: number) => (this.caesarShift = value);

	setKey = (value: string) => (this.vigenereKey = value);

	pickAffineA = (index: number) =>
		(this.affineA = AFFINE_COPRIMES[index]!);

	setAffineB = (value: number) => (this.affineB = value);

	setRails = (value: number) => (this.rails = value);

	toggleReference = () => (this.referenceOpen = !this.referenceOpen);

	is = (cipher: CipherId) => this.cipher === cipher;

	copy = (text: string) => void this.toast.copy(text);

	tweak = (candidate: Candidate) => {
		const { params } = candidate;
		this.cipher = candidate.cipherId;
		this.encoding = false;
		if (params?.caesarShift !== undefined)
			this.caesarShift = params.caesarShift;
		if (params?.vigenereKey !== undefined)
			this.vigenereKey = params.vigenereKey;
		if (params?.affineA !== undefined)
			this.affineA = params.affineA;
		if (params?.affineB !== undefined)
			this.affineB = params.affineB;
		if (params?.rails !== undefined) this.rails = params.rails;
		this.manual = true;
	};

	<template>
		<CanonSplit class="decoder" @collapsesTo={{this.collapsesTo}}>
			<:banner>
				<CanonCanvas @height={{this.pictureHeight}}>
					<Picture
						@text={{this.input}}
						@onInput={{this.setInput}}
						@onHeight={{this.measured}}
						@onFocus={{this.setTyping}}
						@cipher={{this.scene.cipher}}
						@encode={{this.scene.encode}}
						@params={{this.scene.params}}
						@source={{this.scene.input}}
						@output={{this.scene.output}}
						@name={{this.scene.name}}
						@detail={{this.scene.detail}}
						@score={{this.scene.score}}
					/>
				</CanonCanvas>
			</:banner>
			<:sidebar>
				<CanonRows @framed={{true}}>
					<CanonHeading @text="Chế độ" />
					<CanonSegmented
						aria-label="Chế độ"
						@items={{this.modes}}
						@selected={{if this.manual 1 0}}
						@onChange={{this.pickMode}}
					/>
					{{#if this.manual}}
						<CanonRow
							@title="Mật mã"
							@form="flush"
							as |titleId|
						>
							<CanonMenuCell
								@items={{this.cipherLabels}}
								@selected={{this.cipherIndex}}
								@labelledBy={{titleId}}
								@onChange={{this.pickCipher}}
							/>
						</CanonRow>
						<CanonSegmented
							aria-label="Hướng mã hóa"
							@items={{this.directions}}
							@selected={{if
								this.encoding
								1
								0
							}}
							@onChange={{this.pickDirection}}
						/>
						{{#if (this.is "caesar")}}
							<CanonRow
								@title="Độ dịch"
								@form="flush"
								as |titleId|
							>
								<CanonNumberField
									@value={{this.caesarShift}}
									@min={{1}}
									@max={{25}}
									@labelledBy={{titleId}}
									@onChange={{this.setShift}}
								/>
							</CanonRow>
						{{else if (this.is "vigenere")}}
							<CanonRow
								@title="Khóa"
								@form="flush"
							>
								<CanonTextCell
									class="dec-key"
									aria-label="Khóa"
									autocapitalize="characters"
									autocomplete="off"
									spellcheck="false"
									@value={{this.vigenereKey}}
									@placeholder="LEMON"
									@onChange={{this.setKey}}
								/>
							</CanonRow>
						{{else if (this.is "affine")}}
							<CanonRow
								@title="a"
								@form="stacked"
							>
								<CanonSegmented
									aria-label="a"
									@items={{this.coprimes}}
									@columns={{6}}
									@selected={{this.affineIndex}}
									@onChange={{this.pickAffineA}}
								/>
							</CanonRow>
							<CanonRow
								@title="b"
								@form="flush"
								as |titleId|
							>
								<CanonNumberField
									@value={{this.affineB}}
									@min={{0}}
									@max={{25}}
									@labelledBy={{titleId}}
									@onChange={{this.setAffineB}}
								/>
							</CanonRow>
						{{else if
							(this.is "rail-fence")
						}}
							<CanonRow
								@title="Số hàng"
								@form="flush"
								as |titleId|
							>
								<CanonNumberField
									@value={{this.rails}}
									@min={{2}}
									@max={{10}}
									@labelledBy={{titleId}}
									@onChange={{this.setRails}}
								/>
							</CanonRow>
						{{/if}}
					{{/if}}
				</CanonRows>
			</:sidebar>
			<:main>
				{{#if this.manual}}
					<Result
						class="dec-output"
						@heading="Kết quả"
						@text={{this.output}}
						@fileName="decoded.txt"
						@busy={{if
							this.error
							true
							false
						}}
					>
						<:extra>
							{{#if this.error}}
								<CanonStatus
									@text={{this.error}}
									@tone="warn"
									@row={{true}}
								/>
							{{/if}}
						</:extra>
					</Result>
				{{else}}
					<CanonRows
						class="dec-candidates"
						@framed={{true}}
					>
						{{#if this.trimmed}}
							<CanonHeading
								@text="Các kết quả phù hợp"
							/>
							{{#each
								this.candidates
								as |candidate index|
							}}
								<CandidateRow
									@candidate={{candidate}}
									@lit={{if
										index
										false
										true
									}}
									@onCopy={{fn
										this.copy
										candidate.output
									}}
									@onTweak={{if
										candidate.params
										(fn
											this.tweak
											candidate
										)
									}}
								/>
							{{else}}
								<CanonEmptyRow
									@text="Không tìm thấy kết quả đủ tin cậy. Hãy thử chế độ Thủ công nếu bạn biết loại mật mã."
								/>
							{{/each}}
							{{#if
								this.candidates.length
							}}
								<CanonStatus
									class="dec-note"
									@text="Các kết quả được xếp hạng theo mức độ giống tiếng Anh (tần suất chữ cái và từ phổ biến). Việc tìm khóa Vigenère dựa trên chỉ số trùng hợp và hiệu quả nhất với bản mã dài hơn khoảng 50 chữ cái."
									@tone="muted"
									@row={{true}}
								/>
							{{/if}}
						{{else}}
							<CanonHeading
								@text="Ví dụ"
							/>
							<CanonGrid
								@columns={{3}}
							>
								{{#each
									this.samples
									as |sample|
								}}
									<CanonButton
										@kind="cell"
										@text={{sample.label}}
										@onClick={{fn
											this.setInput
											sample.text
										}}
									/>
								{{/each}}
							</CanonGrid>
						{{/if}}
					</CanonRows>
				{{/if}}
				<CanonRows
					class="dec-reference"
					@framed={{true}}
				>
					<CanonButton
						class="dec-reference-toggle"
						@kind="cell"
						@text="Tra cứu mật mã"
						@icon={{if
							this.referenceOpen
							CloseIcon
							OpenIcon
						}}
						aria-expanded={{if
							this.referenceOpen
							"true"
							"false"
						}}
						@onClick={{this.toggleReference}}
					/>
					{{#if this.referenceOpen}}
						{{#each
							this.reference
							as |section|
						}}
							<CanonHeading
								@text={{section.title}}
							/>
							<ul
								class="dec-reference-list"
							>
								{{#each
									section.entries
									as |entry|
								}}
									<li
									>{{#if
											entry.name
										}}<strong
											>{{entry.name}}</strong>
											—
										{{/if}}{{entry.text}}</li>
								{{/each}}
							</ul>
						{{/each}}
					{{/if}}
				</CanonRows>
			</:main>
		</CanonSplit>
	</template>
}

