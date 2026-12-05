import Component from '@glimmer/component';
import type { TOC } from '@ember/component/template-only';
import { tracked } from '@glimmer/tracking';
import CanonButton from 'hackvncanon/components/canon-button';
import CanonDialog from 'hackvncanon/components/canon-dialog';
import CanonSheet from 'hackvncanon/components/canon-sheet';
import { IconSvg } from 'hack-vn/components/icon';
import BrandWordmark from 'hack-vn/components/brand-wordmark';
import { persist } from 'hack-vn/lib/errata/write/library';
import { persistencePref } from 'hack-vn/lib/substrata/persistence-pref';
import { TrackedExternal } from 'hack-vn/lib/tracked-external';
import { eq } from 'ember-truth-helpers';
import 'hack-vn/components/substrata/pages/pages.css';

const seen = persistencePref('errata:onboarding-seen');

interface Slide {
	id: string;
	text: string;
	storage?: boolean;
	touch?: boolean;
}

const SLIDES = (
	[
		{
			id: 'hello',
			text: 'Chào bạn, chào mừng đến với Errata. Bộ công cụ mới này bao gồm một trình chỉnh sửa tài liệu và một công cụ soạn thảo văn bản. Bạn có thể chỉnh sửa PDF, thực sự, và viết tài liệu văn bản. Nó vẫn đang trong giai đoạn truy cập sớm.',
		},
		{
			id: 'local',
			text: 'Giống như mọi thứ khác trong HACK.vn, nó chạy hoàn toàn trong trình duyệt của bạn. Do đó, máy tính của bạn khá quan trọng đối với hiệu suất. Một tài liệu dài có thể chạy chậm trên máy của bạn.',
		},
		{
			id: 'private',
			text: 'Nó cũng hoàn toàn riêng tư theo thiết kế. Không có gì được gửi đi đâu cả, tài liệu của bạn cũng không ngoại lệ. Nó cũng là mã nguồn mở, nên tôi có thể chứng minh điều này.',
		},
		{
			id: 'storage',
			storage: true,
			text: 'Nếu bạn muốn tài liệu của mình được lưu trong trình duyệt này, bạn phải bật LocalStorage. Errata hoạt động tốt mà không cần nó, nhưng bạn sẽ phải xuất những gì muốn giữ lại.',
		},
		{
			id: 'touch',
			touch: true,
			text: 'Vì bạn đang dùng màn hình cảm ứng: Errata *se* hoạt động bình thường, nhưng tôi chỉ có thể kiểm tra với các thiết bị mình có. Hỗ trợ cảm ứng còn khá mới, nên vui lòng báo lỗi nếu có.',
		},
		{
			id: 'beta',
			text: 'Errata vẫn còn trong giai đoạn truy cập sớm. Vui lòng báo lỗi đến toiquantri@gmail.com. Cảm ơn bạn đã đến sớm như vậy.',
		},
	] satisfies Slide[] as Slide[]
).filter((s) => !s.touch || navigator.maxTouchPoints > 1);

const parts = (text: string) =>
	text.split('*').map((text, i) => ({ text, em: i % 2 === 1 }));

const Words = <template>
	<p>
		{{~#each (parts @text) as |part|~}}
			{{~#if part.em~}}
				<em>{{part.text}}</em>
			{{~else~}}
				{{part.text}}
			{{~/if~}}
		{{~/each~}}
	</p>
</template> satisfies TOC<{ Args: { text: string } }>;

export default class Onboarding extends Component<{
	Args: { phone: boolean };
}> {
	@tracked open = !navigator.webdriver && !seen.get();
	@tracked index = 0;
	stored = new TrackedExternal(persist.subscribe, persist.get);

	willDestroy() {
		super.willDestroy();
		this.stored.unsubscribe();
	}

	get slide(): Slide {
		return SLIDES[this.index]!;
	}

	get last() {
		return this.index === SLIDES.length - 1;
	}

	back = () => {
		this.index = Math.max(0, this.index - 1);
	};

	next = () => {
		if (this.last) this.close();
		else this.index += 1;
	};

	close = () => {
		seen.set(true);
		this.open = false;
	};

	store = () => persist.set(true);

	<template>
		{{#let (if @phone CanonSheet CanonDialog) as |Frame|}}
			<Frame
				class="sub-pg-onb"
				@open={{this.open}}
				@onClose={{this.close}}
				aria-label="Errata"
				data-onboarding
			>
				<:default>
					<div
						class="sub-pg-onb-page"
						data-slide={{this.slide.id}}
					>
						{{#if this.slide.storage}}
							<Words
								@text={{this.slide.text}}
							/>
						{{/if}}
						<BrandWordmark
							class="sub-pg-onb-art"
							aria-hidden="true"
						/>
						{{#if this.slide.storage}}
							<CanonButton
								class="sub-pg-onb-storage"
								@kind="primary"
								@text="Lưu trong trình duyệt này"
								@icon={{component
									IconSvg
									name=(if
										this.stored.current
										"check"
										"hard-drive"
									)
								}}
								@disabled={{this.stored.current}}
								@onClick={{this.store}}
							/>
						{{else}}
							<Words
								@text={{this.slide.text}}
							/>
						{{/if}}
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
							@disabled={{eq
								this.index
								0
							}}
							@onClick={{this.back}}
						/>
						<span
							class="sub-pg-onb-dots"
							aria-hidden="true"
						>
							{{#each
								SLIDES key="id"
								as |s i|
							}}
								<span
									class="sub-pg-onb-dot
										{{if
											(eq
												i
												this.index
											)
											'is-on'
										}}"
								></span>
							{{/each}}
						</span>
						<CanonButton
							@kind="primary"
							@text={{if
								this.last
								"Bắt đầu"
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

