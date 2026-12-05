import RouteTemplate from 'ember-route-template';
import { pageTitle } from 'ember-page-title';
import ToolGrid from 'hack-vn/components/tool-grid';
import BrandWordmark from 'hack-vn/components/brand-wordmark';
import { experimentsCategory } from 'hack-vn/lib/tools';

const INTRO =
	'Đây là những công cụ nhỏ, đơn giản, chưa thuộc danh mục nào. Chúng có thể được thêm hoặc gỡ bỏ mà không báo trước; tính hữu ích và cách hoạt động cũng chưa được đảm bảo.';

export default RouteTemplate(
	<template>
		{{pageTitle experimentsCategory.name}}

		<div class="dt-tool-page">
			<div class="dt-tool-body">
				<header class="dt-tool-header is-capped">
					<div class="dt-tool-heading">
						<h1 class="dt-exp-title">
							<BrandWordmark
								@label={{experimentsCategory.name}}
								class="dt-exp-art"
							/>
						</h1>
						<p
							class="dt-tool-desc"
						>{{INTRO}}</p>
					</div>
				</header>

				<ToolGrid
					@tools={{experimentsCategory.tools}}
				/>
			</div>
		</div>
	</template>,
);
