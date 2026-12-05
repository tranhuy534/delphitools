import Component from '@glimmer/component';
import { tracked } from '@glimmer/tracking';
import CanonButton from 'hackvncanon/components/canon-button';
import CanonHeading from 'hackvncanon/components/canon-heading';
import CanonRow from 'hackvncanon/components/canon-row';
import { IconSvg } from 'hack-vn/components/icon';
import MaskGrid from 'hack-vn/components/mask-grid';
import type { MaskShape } from 'hack-vn/lib/mask-shapes';
import type { Layer } from 'hack-vn/lib/substrata/doc-model';
import { setMask } from 'hack-vn/lib/substrata/layer-ops';

export default class MaskSection extends Component<{
	Args: { layer: Layer };
}> {
	@tracked open = false;

	get mask() {
		return this.args.layer.mask ?? null;
	}

	get title(): string {
		return this.mask?.label ?? 'Không có';
	}

	toggle = () => {
		this.open = !this.open;
	};

	pick = (shape: MaskShape) =>
		setMask(this.args.layer.id, { d: shape.d, label: shape.label });

	clear = () => setMask(this.args.layer.id, null);

	<template>
		<CanonHeading @text="Mặt nạ" />
		<CanonRow
			class="sub-ip-mask"
			@title={{this.title}}
			@form="flush"
		>
			{{#if this.mask}}
				<CanonButton
					@kind="cell"
					@icon={{component IconSvg name="x"}}
					@label="Xóa mặt nạ"
					@onClick={{this.clear}}
					title="Xóa mặt nạ"
				/>
			{{/if}}
			<CanonButton
				@kind="segment"
				@text="Hình dạng"
				@icon={{component IconSvg name="shapes"}}
				@selected={{this.open}}
				@onClick={{this.toggle}}
				aria-expanded={{if this.open "true" "false"}}
			/>
		</CanonRow>
		{{#if this.open}}
			<div class="sub-ip-mask-grid">
				<MaskGrid
					@selected={{this.mask.d}}
					@onSelect={{this.pick}}
				/>
			</div>
		{{/if}}
	</template>
}

