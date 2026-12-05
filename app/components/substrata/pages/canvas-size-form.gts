import Component from '@glimmer/component';
import { tracked } from '@glimmer/tracking';
import { on } from '@ember/modifier';
import { modifier } from 'ember-modifier';
import CanonButton from 'hackvncanon/components/canon-button';
import CanonColourWell from 'hackvncanon/components/canon-colour-well';
import CanonHeading from 'hackvncanon/components/canon-heading';
import CanonNumberField from 'hackvncanon/components/canon-number-field';
import CanonRow from 'hackvncanon/components/canon-row';
import CanonSwitch from 'hackvncanon/components/canon-switch';
import { hex, parseHex, type Rgb } from 'hackvncanon/lib/colour';
import { IconSvg } from 'hack-vn/components/icon';
import {
	DEFAULT_ARTBOARD,
	type Artboard,
} from 'hack-vn/lib/substrata/doc-model';
import { getSnapshot } from 'hack-vn/lib/substrata/doc-store';
import {
	resizeArtboardReflow,
	setArtboard,
} from 'hack-vn/lib/substrata/artboard-ops';
import { createScene } from 'hack-vn/lib/substrata/file-ops';
import { importImageFile } from 'hack-vn/lib/substrata/import-raster';
import { viewport } from 'hack-vn/lib/substrata/viewport';
import type { CanvasSize } from 'hack-vn/lib/substrata/canvas-sizes';
import { clampSide } from './figures';
import SizePopover from './size-popover';

interface Signature {
	Args: {
		new?: boolean;
		onDone: () => void;
	};
}

const WHITE: Rgb = [255, 255, 255];

export default class CanvasSizeForm extends Component<Signature> {
	seed: Artboard = this.args.new
		? DEFAULT_ARTBOARD
		: (getSnapshot()?.artboard ?? DEFAULT_ARTBOARD);

	@tracked width = this.seed.width;
	@tracked height = this.seed.height;
	@tracked reflow = false;
	@tracked transparent = this.seed.background === null;
	@tracked colour: Rgb = parseHex(this.seed.background ?? '') ?? WHITE;

	@tracked picked?: string;

	#file: HTMLInputElement | null = null;

	pickSize = (size: CanvasSize) => {
		this.picked = size.id;
		this.width = size.width;
		this.height = size.height;
	};

	setWidth = (v: number) => (this.width = v);
	setHeight = (v: number) => (this.height = v);
	setReflow = (on: boolean) => (this.reflow = on);
	setTransparent = (on: boolean) => (this.transparent = on);
	setColour = (c: Rgb) => (this.colour = c);

	apply = () => {
		const width = clampSide(this.width);
		const height = clampSide(this.height);
		if (this.args.new) {
			createScene({
				...DEFAULT_ARTBOARD,
				width,
				height,
				background: this.transparent
					? null
					: hex(this.colour),
			});
			viewport.fit();
		} else {
			const ab = getSnapshot()?.artboard;
			if (
				this.reflow &&
				ab &&
				(width !== ab.width || height !== ab.height)
			) {
				resizeArtboardReflow({ width, height });
				viewport.fit();
			} else {
				setArtboard({ width, height });
			}
		}
		this.args.onDone();
	};

	registerFile = modifier((input: HTMLInputElement) => {
		this.#file = input;
		return () => {
			this.#file = null;
		};
	});

	pickPhoto = () => this.#file?.click();

	fromPhoto = async (event: Event) => {
		const input = event.target as HTMLInputElement;
		const file = input.files?.[0];
		input.value = '';
		if (!file) return;
		let size: { width: number; height: number };
		try {
			const bmp = await createImageBitmap(file);
			size = { width: bmp.width, height: bmp.height };
			bmp.close();
		} catch {
			return;
		}
		createScene({ ...DEFAULT_ARTBOARD, ...size });
		await importImageFile(file);
		viewport.fit();
		this.args.onDone();
	};

	<template>
		<CanonHeading @text={{if @new "Mới" "Kích thước bảng vẽ"}} />
		<SizePopover
			@width={{this.width}}
			@height={{this.height}}
			@picked={{this.picked}}
			@onPick={{this.pickSize}}
		/>
		<CanonRow @title="Chiều rộng" @form="flush" as |id|>
			<CanonNumberField
				@value={{this.width}}
				@min={{1}}
				@max={{20000}}
				@unit="px"
				@labelledBy={{id}}
				@onChange={{this.setWidth}}
			/>
		</CanonRow>
		<CanonRow @title="Chiều cao" @form="flush" as |id|>
			<CanonNumberField
				@value={{this.height}}
				@min={{1}}
				@max={{20000}}
				@unit="px"
				@labelledBy={{id}}
				@onChange={{this.setHeight}}
			/>
		</CanonRow>
		{{#if @new}}
			<CanonRow @title="Trong suốt" as |id|>
				<CanonSwitch
					@on={{this.transparent}}
					@onChange={{this.setTransparent}}
					aria-labelledby={{id}}
				/>
			</CanonRow>
			{{#unless this.transparent}}
				<CanonColourWell
					@label="Nền"
					@colour={{this.colour}}
					@onChange={{this.setColour}}
				/>
			{{/unless}}
		{{else}}
			<CanonRow @title="Sắp xếp lại lớp" as |id|>
				<CanonSwitch
					@on={{this.reflow}}
					@onChange={{this.setReflow}}
					aria-labelledby={{id}}
				/>
			</CanonRow>
		{{/if}}
		<CanonButton
			class="sub-pg-primary"
			@kind="primary"
			@text={{if @new "Tạo" "Áp dụng"}}
			@icon={{component IconSvg name="check"}}
			@onClick={{this.apply}}
		/>
		{{#if @new}}
			<input
				type="file"
				accept="image/*"
				class="dt-sr-only"
				tabindex="-1"
				aria-label="Từ ảnh"
				{{this.registerFile}}
				{{on "change" this.fromPhoto}}
			/>
			<CanonButton
				@kind="secondary"
				@text="Từ ảnh"
				@icon={{component IconSvg name="image"}}
				@onClick={{this.pickPhoto}}
			/>
		{{/if}}
	</template>
}

