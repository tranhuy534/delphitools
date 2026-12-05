import Route from '@ember/routing/route';
import { service } from '@ember/service';
import type RouterService from '@ember/routing/router-service';
import { getToolById } from 'hack-vn/lib/tools';
import { loadToolComponent } from 'hack-vn/components/tools/registry';
import type { Tool } from 'hack-vn/lib/tools';
import type { ComponentLike } from '@glint/template';

export interface ToolModel {
	tool: Tool;
	component: ComponentLike<object> | undefined;
	seo: {
		title: string;
		description: string;
		canonical: string;
		ogImage: string;
	};
}

const ORIGIN = 'https://hack.vn';

export default class ToolRoute extends Route<ToolModel> {
	@service declare router: RouterService;

	beforeModel() {
		const { tool_id: id } = this.paramsFor('tools.tool') as {
			tool_id: string;
		};
		if (!getToolById(id))
			this.router.replaceWith('not-found', `tools/${id}`);
	}

	async model(params: { tool_id: string }): Promise<ToolModel> {
		const tool = getToolById(params.tool_id);
		if (!tool) throw new Error(`Unknown tool: ${params.tool_id}`);
		
		const toolUrl = `/tools/${tool.id}`;
		const canonical = `${ORIGIN}${toolUrl}`;
		const ogImage = `${ORIGIN}${toolUrl}/og.png`;
		
		return {
			tool,
			component: await loadToolComponent(
				tool.component ?? tool.id,
			),
			seo: {
				title: `${tool.name} miễn phí trực tuyến - HACK.vn`,
				description: tool.description,
				canonical,
				ogImage,
			},
		};
	}

	setupController(controller: any, model: ToolModel) {
		super.setupController(controller, model);
		controller.set('seo', model.seo);
	}
}
