import Component from '@glimmer/component';
import { tracked } from '@glimmer/tracking';
import CanonButton from 'hackvncanon/components/canon-button';
import CanonDialog from 'hackvncanon/components/canon-dialog';
import CanonSheet from 'hackvncanon/components/canon-sheet';
import { IconSvg } from 'hack-vn/components/icon';
import BrandWordmark from 'hack-vn/components/brand-wordmark';
import { finishOnboarding } from 'hack-vn/lib/substrata/onboarding-pref';
import {
	getPersistenceEnabled,
	setPersistenceEnabled,
	subscribePersistence,
} from 'hack-vn/lib/substrata/persistence-pref';
import { toast } from 'hack-vn/lib/substrata/toast';
import { TrackedExternal } from 'hack-vn/lib/tracked-external';
import './pages.css';

const BUG_MAILTO = 'mailto:toiquantri@gmail.com?subject=substrata%20bug%20report';

const touch = navigator.maxTouchPoints > 1;
const SLIDES = touch
	? (['hello', 'local', 'private', 'storage', 'touch', 'beta'] as const)
	: (['hello', 'local', 'private', 'storage', 'beta'] as const);

class StorageButton extends Component {
	enabled = new TrackedExternal(
		subscribePersistence,
		getPersistenceEnabled,
	);

	willDestroy() {
		super.willDestroy();
		this.enabled.unsubscribe();
	}

	turnOn = () => {
		setPersistenceEnabled(true);
		toast('saved');
	};

	<template>
		<CanonButton
			class="sub-pg-onb-storage"
			@kind="primary"
			@text="Lưu trong trình duyệt này"
			@icon={{component
				IconSvg
				name=(if
					this.enabled.current
					"check"
					"hard-drive"
				)
			}}
			@disabled={{this.enabled.current}}
			@onClick={{this.turnOn}}
		/>
	</template>
}

export default class Onboarding extends Component<{
	Args: { open: boolean; phone: boolean };
}> {
	@tracked slide = 0;

	slides = SLIDES;

	get id() {
		return SLIDES[this.slide] ?? 'hello';
	}

	get last() {
		return this.slide === SLIDES.length - 1;
	}

	get first() {
		return this.slide === 0;
	}

	is = (id: string) => this.id === id;
	dotOn = (index: number) => index === this.slide;

	back = () => {
		this.slide = Math.max(0, this.slide - 1);
	};

	next = () => {
		if (this.last) finishOnboarding();
		else this.slide += 1;
	};

	closed = () => {
		if (this.args.open) finishOnboarding();
	};

	<template>
		{{#let (if @phone CanonSheet CanonDialog) as |Frame|}}
			<Frame
				class="sub-pg-onb"
				@open={{@open}}
				@onClose={{this.closed}}
				aria-label="Trình chỉnh sửa ảnh HACK.vn"
			>
				<:default>
					<div class="sub-pg-onb-page">
						{{#if (this.is "hello")}}
							<BrandWordmark
								class="sub-pg-onb-art"
								aria-hidden="true"
							/>
							<p>
								Xin chào! Đây là
								công cụ chỉnh sửa
								ảnh của HACK.vn,
								với hiệu ứng,
								lớp, bộ lọc,
								mô phỏng phim,
								cắt ảnh, văn bản
								và nhiều tính năng khác.
							</p>
							<p>Công cụ vẫn đang
								trong giai đoạn
								truy cập sớm.</p>
						{{else if (this.is "local")}}
							<BrandWordmark
								class="sub-pg-onb-art"
								aria-hidden="true"
							/>
							<p>
								Mọi thao tác đều
								được thực hiện
								trực tiếp trong
								trình duyệt. Máy
								cấu hình thấp có
								thể xử lý chậm hơn.
							</p>
						{{else if (this.is "private")}}
							<BrandWordmark
								class="sub-pg-onb-art"
								aria-hidden="true"
							/>
							<p>
								Vì chạy ngay
								trong trình
								duyệt, công cụ
								được thiết kế để
								bảo vệ quyền
								riêng tư. Dữ
								liệu, hình ảnh,
								thao tác và
								thông tin phân
								tích không được
								gửi về máy chủ.
								Mã nguồn mở cho
								phép bạn tự kiểm
								chứng điều này.
							</p>
							<p
								class="sub-pg-onb-note"
							>
								Lưu ý: một số
								công cụ cần tải
								tài nguyên khi
								dùng lần đầu,
								chẳng hạn công
								cụ xóa nền tải
								mô hình xử lý về
								thiết bị của bạn.
							</p>
						{{else if (this.is "storage")}}
							<p>
								Bật bộ nhớ cục
								bộ nếu bạn muốn
								lưu cài đặt,
								tệp hoặc tùy
								chọn.
							</p>
							<BrandWordmark
								class="sub-pg-onb-art"
								aria-hidden="true"
							/>
							<StorageButton />
							<p>
								Công cụ vẫn hoạt
								động nếu bạn
								tắt tùy chọn
								này và sẽ không
								lưu cookie hay
								dữ liệu cục bộ.
								Tuy nhiên, tính
								năng tự lưu và
								ghi nhớ tùy chọn
								công cụ sẽ không
								khả dụng.
							</p>
						{{else if (this.is "touch")}}
							<p>
								Trên màn hình
								cảm ứng: dùng
								hai ngón tay để
								di chuyển và
								thu phóng bảng
								vẽ; dùng một
								ngón tay hoặc
								bút cảm ứng để
								sử dụng công cụ
								đang chọn. Hỗ
								trợ cảm ứng còn
								đang thử nghiệm.
							</p>
						{{else}}
							<BrandWordmark
								class="sub-pg-onb-art"
								aria-hidden="true"
							/>
							<p>
								HACK.vn vẫn đang
								trong giai đoạn
								thử nghiệm công
								khai. Nếu gặp
								lỗi, vui lòng
								báo cho chúng tôi
								qua địa chỉ:
								<a
									href={{BUG_MAILTO}}
								>toiquantri@gmail.com</a>
								hoặc nhấn nút
								Góp ý trên
								thanh công cụ.
							</p>
							<p>Cảm ơn bạn đã
								trải nghiệm sớm.</p>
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
									data-slide={{s}}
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

