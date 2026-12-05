import type { TOC } from '@ember/component/template-only';
import { LinkTo } from '@ember/routing';

export const BUILT_WITH: { name: string; url?: string; route?: string }[] = [
	{ name: 'Ember', url: '/' },
	{ name: 'Glimmer', url: '/' },
	{
		name: 'Embroider',
		url: '/',
	},
	{ name: 'Vite', url: '/' },
	{ name: 'Crayon', url: '/' },
	{ name: 'Lucide', url: '/' },
];


const AboutHackvnBody: TOC<{ Element: HTMLDivElement }> = <template>
	<div class="dt-about-body" ...attributes>
		<div class="dt-about-lede">
			<p>
				<strong>HACK.vn</strong> là bộ sưu tập hơn 80 công cụ trực tuyến
				miễn phí dành cho thiết kế, chỉnh sửa ảnh và video, xử lý PDF
				và lập trình viên.
			</p>
			<p>
				Các công cụ mở ngay trên trình duyệt, xử lý nhanh và giúp bạn
				hoàn thành công việc mà không cần cài đặt phức tạp.
			</p>
		</div>

		<div class="dt-about-block">
			<h3>Giá trị cốt lõi</h3>
			<div class="dt-chips">
				<span>Chạy trực tiếp trên trình duyệt — 100% Client-side</span>
				<span>Không cần đăng nhập — Không thu phí</span>
				<span>Tốc độ xử lý tức thì</span>
			</div>
		</div>

		<div class="dt-about-cols">
			<div>
				<h3>Truy cập chính thức</h3>
				<p>
					<a
						href="/"
					>
						hack.vn
					</a>
				</p>
			</div>
			<div>
				<h3>Quyền riêng tư</h3>
				<p><LinkTo @route="privacy">Xem chính sách bảo mật</LinkTo></p>
			</div>
		</div>

		<div class="dt-about-block">
			<h3>Được xây dựng với</h3>
			<div class="dt-chips">
				{{#each BUILT_WITH as |lib|}}
					{{#if lib.url}}
						<a
							href={{lib.url}}
						>
							{{lib.name}}
						</a>
					{{else}}
						<span>{{lib.name}}</span>
					{{/if}}
				{{/each}}
			</div>
			<p class="dt-about-note">
				Nền tảng được phát triển dựa trên mã nguồn mở cộng đồng
				theo giấy phép 0BSD.
			</p>
		</div>
	</div>
</template>;

export default AboutHackvnBody;
