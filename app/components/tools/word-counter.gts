import Component from '@glimmer/component';
import { tracked } from '@glimmer/tracking';
import { service } from '@ember/service';
import type Owner from '@ember/owner';
import CanonBar from 'hackvncanon/components/canon-bar';
import CanonButton from 'hackvncanon/components/canon-button';
import CanonCanvas from 'hackvncanon/components/canon-canvas';
import CanonFigure from 'hackvncanon/components/canon-figure';
import CanonGrid from 'hackvncanon/components/canon-grid';
import CanonHeading from 'hackvncanon/components/canon-heading';
import CanonRows from 'hackvncanon/components/canon-rows';
import CanonSplit from 'hackvncanon/components/canon-split';
import CanonTiles from 'hackvncanon/components/canon-tiles';
import type CanonToastService from 'hackvncanon/services/canon-toast';
import { IconSvg } from 'hack-vn/components/icon';
import {
	averageWordLength,
	countText,
	statsReport,
	topWords,
} from 'hack-vn/components/tools/word-counter/count';
import Picture from 'hack-vn/components/tools/word-counter/picture';
import './word-counter/word-counter.css';

export {
	countText,
	statsReport,
	type TextStats,
} from 'hack-vn/components/tools/word-counter/count';

const CopyIcon = <template><IconSvg @name="copy" /></template>;
const MoreIcon = <template><IconSvg @name="chevron-down" /></template>;
const FewerIcon = <template><IconSvg @name="chevron-up" /></template>;

const listed = { folded: 5, unfolded: 25 };

export default class WordCounter extends Component {
	@service('canon-toast') declare toast: CanonToastService;

	@tracked text = '';
	@tracked unfolded = false;
	@tracked pictureHeight?: number;

	constructor(owner: Owner, args: object) {
		super(owner, args);
		const query = new URLSearchParams(window.location.search);
		this.text = query.get('wcText') ?? '';
		this.unfolded = query.get('wcMore') === '1';
	}

	get stats() {
		return countText(this.text);
	}

	get figures() {
		const { stats } = this;
		return [
			{ label: 'Từ', value: stats.words },
			{ label: 'Ký tự', value: stats.characters },
			{ label: 'Câu', value: stats.sentences },
			{ label: 'Đoạn văn', value: stats.paragraphs },
		].map((figure) => ({
			...figure,
			text: figure.value.toLocaleString(),
		}));
	}

	get tiles() {
		const { stats } = this;
		return [
			{
				label: 'Không tính khoảng trắng',
				value: stats.charactersNoSpaces.toLocaleString(),
			},
			{ label: 'Dòng', value: stats.lines.toLocaleString() },
			{
				label: 'Độ dài từ trung bình',
				value: `${averageWordLength(stats)} ký tự`,
			},
			{ label: 'Thời gian đọc', value: stats.readingTime },
			{ label: 'Thời gian nói', value: stats.speakingTime },
		];
	}

	get top() {
		return topWords(
			this.text,
			this.unfolded ? listed.unfolded : listed.folded + 1,
		);
	}

	get frequent() {
		const { top } = this;
		const most = top[0]?.count ?? 1;
		const shown = this.unfolded ? top : top.slice(0, listed.folded);
		return shown.map((row) => ({
			...row,
			times: `×${row.count}`,
			share: row.count / most,
		}));
	}

	get hasMore() {
		return this.top.length > listed.folded;
	}

	setText = (text: string) => (this.text = text);

	toggleMore = () => (this.unfolded = !this.unfolded);

	copyStats = () => void this.toast.copy(statsReport(this.stats));

	measured = (height: number) => {
		if (height + 2 !== this.pictureHeight)
			this.pictureHeight = height + 2;
	};

	<template>
		<CanonSplit
			class="word-counter"
			@halves={{true}}
			@collapsesTo={{150}}
		>
			<:sidebar>
				<CanonCanvas @height={{this.pictureHeight}}>
					<Picture
						@text={{this.text}}
						@words={{this.stats.words}}
						@onInput={{this.setText}}
						@onHeight={{this.measured}}
					/>
				</CanonCanvas>
			</:sidebar>
			<:main>
				<CanonRows @framed={{true}}>
					<CanonGrid @columns={{2}}>
						{{#each
							this.figures
							as |figure|
						}}
							<div
								class="wc-figure"
								role="group"
								aria-label={{figure.label}}
							>
								<CanonFigure
									@text={{figure.text}}
									@size={{32}}
								/>
								<span
									class="wc-figure-label"
								>{{figure.label}}</span>
							</div>
						{{/each}}
					</CanonGrid>
					<CanonTiles @items={{this.tiles}} />
					<CanonButton
						@kind="primary"
						@text="Sao chép thống kê"
						@icon={{CopyIcon}}
						@iconStyle="oversized"
						@disabled={{if
							this.text
							false
							true
						}}
						@onClick={{this.copyStats}}
					/>
				</CanonRows>
				{{#if this.frequent.length}}
					<CanonRows @framed={{true}}>
						<CanonHeading
							@text="Xuất hiện nhiều nhất"
						/>
						{{#each this.frequent as |row|}}
							<div
								class="wc-frequent"
								role="group"
								aria-label="{{row.word}} {{row.times}}"
							>
								<span
									class="wc-frequent-word"
								>{{row.word}}</span>
								<span
									class="wc-frequent-times"
								>{{row.times}}</span>
								<CanonBar
									class="wc-frequent-bar"
									@share={{row.share}}
								/>
							</div>
						{{/each}}
						{{#if this.hasMore}}
							<CanonButton
								@kind="cell"
								@text={{if
									this.unfolded
									"Show fewer"
									"Show more"
								}}
								@icon={{if
									this.unfolded
									FewerIcon
									MoreIcon
								}}
								@onClick={{this.toggleMore}}
							/>
						{{/if}}
					</CanonRows>
				{{/if}}
			</:main>
		</CanonSplit>
	</template>
}

