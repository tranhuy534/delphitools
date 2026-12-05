import RouteTemplate from 'ember-route-template';
import CanonTool from 'hack-vn/components/canon-tool';
import type { ToolModel } from 'hack-vn/routes/tools/tool';

export default RouteTemplate<{ Args: { model: ToolModel } }>(
	<template>
		<h1 class="dt-sr-only">{{@model.tool.name}}</h1>
		<CanonTool
			@tool={{@model.tool}}
			@component={{@model.component}}
		/>
	</template>,
);
