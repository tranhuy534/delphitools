import Component from '@glimmer/component';
import type { TOC } from '@ember/component/template-only';
import type { ComponentLike } from '@glint/template';
import CanonBar from 'hackvncanon/components/canon-bar';
import CanonButton from 'hackvncanon/components/canon-button';
import CanonGrid from 'hackvncanon/components/canon-grid';
import CanonHeading from 'hackvncanon/components/canon-heading';
import CanonLoader from 'hackvncanon/components/canon-loader';
import CanonRow from 'hackvncanon/components/canon-row';
import CanonStatus from 'hackvncanon/components/canon-status';
import { IconSvg } from 'hack-vn/components/icon';
import { downloadIcon, passAlong } from 'hack-vn/lib/flow-hooks';

export interface JobResult {
	name: string;
	detail: string;
}

export interface JobSignature {
	Args: {
		title: string;
		icon: ComponentLike;
		failure: string;
		disabled?: boolean;
		busy: boolean;
		progress?: number;
		failed: boolean;
		result?: JobResult | null;
		onRun: () => void;
		onCancel?: () => void;
		onSave: () => void;
		onPreview?: () => void;
	};
}

const Cancel = <template><IconSvg @name="x" /></template>;
const Eye = <template><IconSvg @name="eye" /></template>;
const Save = <template><IconSvg @name={{(downloadIcon)}} /></template>;

export class JobProgress extends Component<{
	Args: { progress?: number; onCancel?: () => void };
}> {
	get share() {
		return this.args.progress ?? 0;
	}

	get percent() {
		const { progress } = this.args;
		return progress === undefined
			? ''
			: `${Math.round(progress * 100)}%`;
	}

	<template>
		<CanonRow class="media-job-progress" @title="Đang xử lý…">
			<span class="media-job-percent">
				<CanonLoader @cell={{5}} @gap={{1}} />
				<span role="status">{{this.percent}}</span>
			</span>
		</CanonRow>
		{{#if this.percent}}
			<CanonBar class="media-job-bar" @share={{this.share}} />
		{{/if}}
		{{#if @onCancel}}
			<CanonButton
				class="media-job-cancel"
				@text="Hủy"
				@icon={{Cancel}}
				@onClick={{@onCancel}}
			/>
		{{/if}}
	</template>
}

const Job: TOC<JobSignature> = <template>
	{{#if @busy}}
		<JobProgress @progress={{@progress}} @onCancel={{@onCancel}} />
	{{else}}
		<CanonButton
			class="media-job-run"
			@kind="primary"
			@text={{@title}}
			@icon={{@icon}}
			@iconStyle="oversized"
			@disabled={{@disabled}}
			@onClick={{@onRun}}
		/>
		{{#if @failed}}
			<CanonStatus
				@text={{@failure}}
				@tone="warn"
				@row={{true}}
			/>
		{{/if}}
		{{#if @result}}
			<CanonHeading @text="Kết quả" />
			<CanonRow
				class="media-job-result"
				@title={{@result.name}}
				@detail={{@result.detail}}
			/>
			{{#if @onPreview}}
				<CanonGrid>
					<CanonButton
						class="media-job-preview"
						@text="Xem trước"
						@icon={{Eye}}
						@onClick={{@onPreview}}
					/>
					<CanonButton
						class="media-job-save"
						@kind="primary"
						@text={{passAlong "Tải xuống"}}
						@icon={{Save}}
						@onClick={{@onSave}}
					/>
				</CanonGrid>
			{{else}}
				<CanonButton
					class="media-job-save"
					@kind="primary"
					@text={{passAlong "Tải xuống"}}
					@icon={{Save}}
					@onClick={{@onSave}}
				/>
			{{/if}}
		{{/if}}
	{{/if}}
</template>;

export default Job;

