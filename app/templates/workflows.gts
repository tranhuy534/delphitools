import RouteTemplate from 'ember-route-template';
import { pageTitle } from 'ember-page-title';
import Icon from 'hack-vn/components/icon';
import WorkflowList from 'hack-vn/components/workflow-list';

const DESCRIPTION = 'Kết hợp nhiều công cụ thành một quy trình';

export default RouteTemplate(
	<template>
		{{pageTitle "Quy trình"}}

		<div class="dt-tool-page">
			<div class="dt-tool-body">
				<header class="dt-tool-header is-capped">
					<span class="dt-tool-icon">
						<Icon @name="workflow" />
					</span>
					<div class="dt-tool-heading">
						<div class="dt-tool-titles">
							<h1>Quy trình</h1>
						</div>
						<p
							class="dt-tool-desc"
						>{{DESCRIPTION}}</p>
					</div>
				</header>

				<WorkflowList />
			</div>
		</div>
	</template>,
);
