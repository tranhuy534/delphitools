import Component from '@glimmer/component';
import { tracked } from '@glimmer/tracking';
import CanonButton from 'hackvncanon/components/canon-button';
import CanonDialog from 'hackvncanon/components/canon-dialog';
import CanonSheet from 'hackvncanon/components/canon-sheet';
import { IconSvg } from 'hack-vn/components/icon';
import BrandWordmark from 'hack-vn/components/brand-wordmark';
import './pages.css';

const WHAT =
	'Mẫu được tạo từ các **lớp mẫu (Strata)**. Bạn có thể chỉnh sửa nội dung trong giới hạn nhất định, nhưng vị trí của lớp được cố định. Ví dụ, lớp chữ cho phép đổi nội dung nhưng không đổi vị trí hoặc phông chữ. Lớp ảnh cho phép bạn **tô một hình bằng ảnh** bằng cách thả ảnh vào đó.';

const HOW =
	'Nhấp chuột phải vào một lớp trong bảng Lớp, rồi chọn **"Tạo lớp mẫu"** trong mục Tùy chọn khác để biến lớp đó thành lớp mẫu có thể tái sử dụng.';

const FRAMES =
	'Lớp mẫu hình ảnh hoạt động như một khung ảnh. Thả ảnh vào để ảnh khớp với hình dạng của lớp và áp dụng hiệu ứng của lớp.';

const NEXT =
	'Hãy tạo ít nhất một lớp mẫu, sau đó lưu lại mẫu qua menu này. Chúng tôi sẽ ở đây.';

const runs = (text: string) =>
	text
		.split(/\*\*(.+?)\*\*/)
		.map((run, i) => ({ run, bold: i % 2 === 1 }));

const SLIDES = [
	{
		id: 'what',
		text: WHAT,
	},
	{ id: 'how', text: HOW },
	{
		id: 'frames',
		text: FRAMES,
	},
	{ id: 'next', text: NEXT },
];

export default class StrataHelp extends Component<{
	Args: { open: boolean; phone: boolean; onClose: () => void };
}> {
	@tracked slide = 0;

	slides = SLIDES;

	get current() {
		return SLIDES[this.slide]!;
	}

	get first() {
		return this.slide === 0;
	}

	get last() {
		return this.slide === SLIDES.length - 1;
	}

	dotOn = (index: number) => index === this.slide;

	back = () => {
		this.slide = Math.max(0, this.slide - 1);
	};

	next = () => {
		if (this.last) this.close();
		else this.slide += 1;
	};

	close = () => {
		this.slide = 0;
		this.args.onClose();
	};

	<template>
		{{#let (if @phone CanonSheet CanonDialog) as |Frame|}}
			<Frame
				class="sub-pg-onb is-fit"
				@open={{@open}}
				@title="Lớp mẫu"
				@onClose={{this.close}}
			>
				<:default>
					<div
						class="sub-pg-onb-page"
						data-slide={{this.current.id}}
					>
						<BrandWordmark
							class="sub-pg-onb-art"
							aria-hidden="true"
						/>
						<p>{{#each
								(runs
									this.current.text
								)
								as |r|
							}}{{#if r.bold}}<strong
									>{{r.run}}</strong>{{else}}{{r.run}}{{/if}}{{/each}}</p>
					</div>
				</:default>
				<:footer>
					<div class="sub-pg-onb-bar">
						<CanonButton
							@kind="cell"
							@text="Quay lại"
							@icon={{component
								IconSvg
								name="chevron-left"
							}}
							@disabled={{this.first}}
							@onClick={{this.back}}
						/>
						<span
							class="sub-pg-onb-dots"
							aria-hidden="true"
						>
							{{#each
								this.slides
								as |s i|
							}}
								<span
									class="sub-pg-onb-dot
										{{if
											(this.dotOn
												i
											)
											'is-on'
										}}"
									data-slide={{s.id}}
								></span>
							{{/each}}
						</span>
						<CanonButton
							@kind="primary"
							@text={{if
								this.last
								"Xong"
								"Tiếp"
							}}
							@onClick={{this.next}}
						/>
					</div>
				</:footer>
			</Frame>
		{{/let}}
	</template>
}

