import { pageTitle } from 'ember-page-title';
import { LinkTo } from '@ember/routing';

<template>
	{{pageTitle "Chính sách bảo mật"}}

	<div class="dt-privacy-page">
		<main class="dt-privacy-content">
			<h1 class="dt-privacy-title">Chính sách bảo mật</h1>
			<p class="dt-privacy-lead">
				HACK.vn cam kết bảo mật tuyệt đối và xử lý dữ liệu ngay trên thiết bị của bạn.
			</p>
			<section>
				<h2>Xử lý cục bộ</h2>
				<p>
					Mọi ảnh, video, âm thanh, PDF và văn bản được xử lý trực tiếp trong trình duyệt
					qua WebAssembly và các công nghệ Web hiện đại. Tệp tin không được chuyển lên máy chủ HACK.vn.
				</p>
			</section>
			<section>
				<h2>Không lưu trữ dữ liệu</h2>
				<p>
					HACK.vn không lưu trữ tệp tin trên máy chủ, không thu thập dữ liệu cá nhân
					và không yêu cầu tài khoản để sử dụng công cụ.
				</p>
			</section>
			<section>
				<h2>Liên hệ quản trị viên</h2>
				<p>Mọi thắc mắc về quyền riêng tư, vui lòng truy cập <a href="/">hack.vn</a>.</p>
			</section>
		</main>
		<LinkTo @route="index" class="dt-btn">Quay lại trang chủ</LinkTo>
	</div>
</template>
