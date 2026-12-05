import Component from '@glimmer/component';
import { on } from '@ember/modifier';
import { service } from '@ember/service';
import { LinkTo } from '@ember/routing';
import RouteTemplate from 'ember-route-template';
import { pageTitle } from 'ember-page-title';
import Icon from 'hack-vn/components/icon';
import BrandWordmark from 'hack-vn/components/brand-wordmark';
import {
	ORDINALS,
	workflowTools,
	type Workflow,
} from 'hack-vn/lib/workflows';
import type FlowService from 'hack-vn/services/flow';

interface Signature {
	Args: { model: Workflow };
}

class WorkflowTemplate extends Component<Signature> {
	@service declare flow: FlowService;

	get legs() {
		return workflowTools(this.args.model).map((tool, index) => ({
			tool,
			ordinal: ORDINALS[index],
		}));
	}

	start = () => void this.flow.start(this.args.model);

	<template>
		{{pageTitle "Quy trình"}}

		<div class="dt-pass-room">
			<svg class="dt-pass-wallpaper" aria-hidden="true">
				<defs>
					<pattern
						id="dt-pass-hex"
						width="120"
						height="208"
						patternUnits="userSpaceOnUse"
					>
						<text
							x="10"
							y="54"
							font-size="6"
							font-weight="900"
							fill="currentColor"
						>HACK.vn</text>
						<text
							x="70"
							y="158"
							font-size="6"
							font-weight="900"
							fill="currentColor"
						>HACK.vn</text>
					</pattern>
				</defs>
				<rect
					width="100%"
					height="100%"
					fill="url(#dt-pass-hex)"
				/>
			</svg>
			<article class="dt-pass">
				<div class="dt-pass-main">
					<p class="dt-pass-band">
						<Icon @name="workflow" />
						Quy trình HACK.vn:
					</p>
					<ol class="dt-pass-legs">
						{{#each
							this.legs key="tool.id"
							as |leg|
						}}
							<li class="dt-pass-leg">
								<span
									class="dt-pass-ord"
								>{{leg.ordinal}}</span>
								<span
									class="dt-pass-tool"
								>
									<Icon
										@name={{leg.tool.icon}}
									/>
									<span
									>{{leg.tool.name}}</span>
								</span>
							</li>
						{{/each}}
					</ol>
				</div>
				<div class="dt-pass-stub">
					<BrandWordmark
						class="dt-pass-barcode"
						aria-hidden="true"
					/>
					<button
						type="button"
						class="dt-wf-go dt-pass-go"
						{{on "click" this.start}}
					>
						Bắt đầu
						<Icon @name="arrow-right" />
					</button>
				</div>
			</article>
			<LinkTo @route="workflows" class="dt-pass-all">
				Tất cả quy trình
			</LinkTo>
		</div>
	</template>
}

export default RouteTemplate(WorkflowTemplate);
