import { pageTitle } from 'ember-page-title';
import { LinkTo } from '@ember/routing';
import BrandWordmark from 'hack-vn/components/brand-wordmark';

<template>
	{{pageTitle "404"}}

	<div class="dt-404-page">
		<BrandWordmark
			class="dt-404-wallpaper"
			aria-hidden="true"
		/>
		<div class="dt-404-hero">
			<h1 class="dt-404-code">404</h1>
			<p class="dt-404-note">Không tìm thấy trang</p>
			<LinkTo @route="index" class="dt-btn dt-404-home">
				Quay về trang chủ
			</LinkTo>
		</div>
		<BrandWordmark
			class="dt-404-bottom-tile"
			aria-hidden="true"
		/>
	</div>
</template>
