import Component from '@glimmer/component';
import { tracked } from '@glimmer/tracking';
import { fn } from '@ember/helper';
import { service } from '@ember/service';
import type Owner from '@ember/owner';
import CanonButton from 'hackvncanon/components/canon-button';
import CanonCanvas from 'hackvncanon/components/canon-canvas';
import CanonCodeBlock from 'hackvncanon/components/canon-code-block';
import CanonHeading from 'hackvncanon/components/canon-heading';
import CanonRow from 'hackvncanon/components/canon-row';
import CanonRows from 'hackvncanon/components/canon-rows';
import CanonSegmented from 'hackvncanon/components/canon-segmented';
import CanonSplit from 'hackvncanon/components/canon-split';
import CanonTextArea from 'hackvncanon/components/canon-text-area';
import CanonTextCell from 'hackvncanon/components/canon-text-cell';
import type CanonToastService from 'hackvncanon/services/canon-toast';
import { IconSvg } from 'hack-vn/components/icon';
import Board, {
	Result,
	type PreviewContent,
} from 'hack-vn/components/tools/meta-tag-genny/preview';
import {
	LIMITS,
	OG_TYPES,
	TWITTER_CARDS,
	generateMetaTags,
	type MetaFields,
} from 'hack-vn/components/tools/meta-tag-genny/tags';
import './meta-tag-genny/meta-tag-genny.css';

type TextField = Exclude<keyof MetaFields, 'ogType' | 'twitterCard'>;

const CopyIcon = <template><IconSvg @name="copy" /></template>;

const DESCRIPTION_PLACEHOLDER = 'Mô tả ngắn về trang của bạn...';
const IMAGE_NOTE = 'Kích thước đề xuất: 1200×630px';
const HANDLE_PLACEHOLDER = '@ten_nguoi_dung';

const SAMPLE: Omit<MetaFields, 'ogType' | 'twitterCard'> = {
	title: 'Ghi chép: in ấn tại nhà',
	description:
		'Bản tin hằng tuần về in risograph, các loại giấy và công cụ vận hành một xưởng in nhỏ.',
	keywords: 'in ấn, risograph, giấy',
	author: 'R. Morgan',
	url: 'https://example.com/notes/printing-at-home',
	siteName: 'Ghi chép',
	image: 'https://example.com/images/press-room.jpg',
	twitterHandle: '@fieldnotes',
};
const LONG_TITLE =
	'Ghi chép: bản tin hằng tuần về in ấn, giấy và những công cụ nhỏ giúp mọi việc dễ dàng hơn';

export default class MetaTagGennyTool extends Component {
	@service('canon-toast') declare toast: CanonToastService;

	@tracked title = '';
	@tracked description = '';
	@tracked keywords = '';
	@tracked author = '';
	@tracked url = '';
	@tracked image = '';
	@tracked siteName = '';
	@tracked twitterHandle = '';
	@tracked ogType = 0;
	@tracked twitterCard = 1;

	constructor(owner: Owner, args: object) {
		super(owner, args);
		const query = new URLSearchParams(window.location.search);
		if (query.get('metaSample')) {
			Object.assign(this, SAMPLE);
			if (query.get('metaLong')) this.title = LONG_TITLE;
		}
		const card = TWITTER_CARDS.indexOf(query.get('metaCard') ?? '');
		if (card >= 0) this.twitterCard = card;
	}

	get fields(): MetaFields {
		return {
			title: this.title,
			description: this.description,
			keywords: this.keywords,
			author: this.author,
			url: this.url,
			image: this.image,
			siteName: this.siteName,
			twitterHandle: this.twitterHandle,
			ogType: OG_TYPES[this.ogType] ?? 'website',
			twitterCard:
				TWITTER_CARDS[this.twitterCard] ?? 'summary',
		};
	}

	get tags() {
		return generateMetaTags(this.fields);
	}

	get content(): PreviewContent {
		return {
			title: this.title,
			description: this.description,
			url: this.url,
			siteName: this.siteName,
			image: this.image,
			large: this.twitterCard === 1,
		};
	}

	get titleCount() {
		return `${[...this.title].length} / ${LIMITS.title}`;
	}

	get titleOver() {
		return [...this.title].length > LIMITS.title;
	}

	get descriptionCount() {
		return `${[...this.description].length} / ${LIMITS.description}`;
	}

	get descriptionOver() {
		return [...this.description].length > LIMITS.description;
	}

	set = (field: TextField, value: string) => {
		this[field] = value;
	};

	setOgType = (index: number) => {
		this.ogType = index;
	};

	setCard = (index: number) => {
		this.twitterCard = index;
	};

	copy = () => void this.toast.copy(this.tags);

	<template>
		<CanonSplit class="meta-tag-genny" @halves={{true}}>
			<:banner>
				<CanonCanvas
					@fitting={{true}}
					@animated={{true}}
				>
					<Board @content={{this.content}} />
				</CanonCanvas>
			</:banner>
			<:sidebar>
				<CanonRows @framed={{true}}>
					<CanonHeading @text="Thẻ meta cơ bản" />
					<CanonRow
						class="{{if
								this.titleOver
								'mt-over'
							}}"
						@title="Tiêu đề trang"
						@detail={{this.titleCount}}
						@form="flush"
						as |titleId|
					>
						<CanonTextCell
							class="mt-cell"
							@value={{this.title}}
							@placeholder="Trang web tuyệt vời của tôi"
							@onChange={{fn
								this.set
								"title"
							}}
							aria-labelledby={{titleId}}
						/>
					</CanonRow>
					<CanonRow
						class="{{if
								this.descriptionOver
								'mt-over'
							}}"
						@title="Mô tả"
						@detail={{this.descriptionCount}}
						@form="stacked"
						as |titleId|
					>
						<CanonTextArea
							class="mt-description"
							@value={{this.description}}
							@placeholder={{DESCRIPTION_PLACEHOLDER}}
							@height={{96}}
							@onChange={{fn
								this.set
								"description"
							}}
							aria-labelledby={{titleId}}
						/>
					</CanonRow>
					<CanonRow
						@title="Từ khóa"
						@form="flush"
						as |titleId|
					>
						<CanonTextCell
							class="mt-cell"
							@value={{this.keywords}}
							@onChange={{fn
								this.set
								"keywords"
							}}
							aria-labelledby={{titleId}}
						/>
					</CanonRow>
					<CanonRow
						@title="Tác giả"
						@form="flush"
						as |titleId|
					>
						<CanonTextCell
							class="mt-cell"
							@value={{this.author}}
							@onChange={{fn
								this.set
								"author"
							}}
							aria-labelledby={{titleId}}
						/>
					</CanonRow>
					<CanonRow
						@title="URL chuẩn"
						@form="flush"
						as |titleId|
					>
						<CanonTextCell
							class="mt-cell mt-cell--url"
							type="url"
							spellcheck="false"
							autocapitalize="off"
							@value={{this.url}}
							@placeholder="https://example.com"
							@onChange={{fn
								this.set
								"url"
							}}
							aria-labelledby={{titleId}}
						/>
					</CanonRow>
				</CanonRows>
				<CanonRows @framed={{true}}>
					<CanonHeading @text="Chia sẻ mạng xã hội" />
					<CanonRow
						@title="Tên trang"
						@form="flush"
						as |titleId|
					>
						<CanonTextCell
							class="mt-cell"
							@value={{this.siteName}}
							@placeholder="Trang web của tôi"
							@onChange={{fn
								this.set
								"siteName"
							}}
							aria-labelledby={{titleId}}
						/>
					</CanonRow>
					<CanonRow
						@title="URL ảnh Open Graph"
						@detail={{IMAGE_NOTE}}
						@form="flush"
						as |titleId|
					>
						<CanonTextCell
							class="mt-cell mt-cell--url"
							type="url"
							spellcheck="false"
							autocapitalize="off"
							@value={{this.image}}
							@placeholder="https://example.com/og-image.jpg"
							@onChange={{fn
								this.set
								"image"
							}}
							aria-labelledby={{titleId}}
						/>
					</CanonRow>
					<CanonRow
						@title="Người tạo"
						@form="flush"
						as |titleId|
					>
						<CanonTextCell
							class="mt-cell"
							autocapitalize="off"
							@value={{this.twitterHandle}}
							@placeholder={{HANDLE_PLACEHOLDER}}
							@onChange={{fn
								this.set
								"twitterHandle"
							}}
							aria-labelledby={{titleId}}
						/>
					</CanonRow>
					<CanonHeading @text="Loại Open Graph" />
					<CanonSegmented
						@items={{OG_TYPES}}
						@selected={{this.ogType}}
						@columns={{3}}
						@onChange={{this.setOgType}}
						aria-label="Loại Open Graph"
					/>
					<CanonHeading @text="Thẻ Twitter Card" />
					<CanonSegmented
						@items={{TWITTER_CARDS}}
						@selected={{this.twitterCard}}
						@columns={{2}}
						@onChange={{this.setCard}}
						aria-label="Thẻ Twitter Card"
					/>
				</CanonRows>
			</:sidebar>
			<:main>
				<CanonRows class="mt-search" @framed={{true}}>
					<CanonHeading @text="Tìm kiếm" />
					<div class="mt-search-row">
						<Result
							@content={{this.content}}
						/>
					</div>
				</CanonRows>
				<CanonRows @framed={{true}}>
					<CanonHeading @text="Thẻ đã tạo" />
					<CanonCodeBlock
						class="mt-code"
						@code={{this.tags}}
						@language="HTML"
					/>
				</CanonRows>
				<CanonRows @framed={{true}}>
					<CanonButton
						@kind="primary"
						@text="Sao chép"
						@icon={{CopyIcon}}
						@iconStyle="oversized"
						@onClick={{this.copy}}
					/>
				</CanonRows>
			</:main>
		</CanonSplit>
	</template>
}

