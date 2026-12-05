import Component from '@glimmer/component';
import { tracked } from '@glimmer/tracking';
import { isDestroying, registerDestructor } from '@ember/destroyable';
import { on } from '@ember/modifier';
import { service } from '@ember/service';
import type Owner from '@ember/owner';
import CanonButton from 'hackvncanon/components/canon-button';
import CanonCanvas from 'hackvncanon/components/canon-canvas';
import CanonGrid from 'hackvncanon/components/canon-grid';
import CanonHeading from 'hackvncanon/components/canon-heading';
import CanonLoader from 'hackvncanon/components/canon-loader';
import CanonRow from 'hackvncanon/components/canon-row';
import CanonRows from 'hackvncanon/components/canon-rows';
import CanonSplit from 'hackvncanon/components/canon-split';
import CanonTiles from 'hackvncanon/components/canon-tiles';
import type CanonToastService from 'hackvncanon/services/canon-toast';
import { IconSvg } from 'hack-vn/components/icon';
import { downloadBlob } from 'hack-vn/lib/download';
import { downloadIcon, passAlong } from 'hack-vn/lib/flow-hooks';
import filePaste from 'hack-vn/modifiers/file-paste';
import Drop from 'hack-vn/components/tools/media/drop';
import { drawnSample } from 'hack-vn/components/tools/image-compressor/sample';
import {
	integral,
	isWhole,
	whole,
	type Rect,
	type Size,
} from 'hack-vn/lib/crop-rect';
import {
	downloadName,
	extensionFor,
} from 'hack-vn/components/tools/paste-image/file-name';
import Picture from 'hack-vn/components/tools/paste-image/picture';
import './paste-image/paste-image.css';

const Paste = <template><IconSvg @name="clipboard-paste" /></template>;
const Trash = <template><IconSvg @name="trash-2" /></template>;
const Reset = <template><IconSvg @name="rotate-ccw" /></template>;
const Copy = <template><IconSvg @name="copy" /></template>;
const Save = <template><IconSvg @name={{(downloadIcon)}} /></template>;

interface Pasted {
	file: Blob;
	type: string;
	url: string;
	image: HTMLImageElement;
	pixels: Size;
}

const none: Size = { width: 0, height: 0 };

export default class PasteImage extends Component {
	@service('canon-toast') declare toast: CanonToastService;
	@tracked pasted?: Pasted;
	@tracked crop: Rect = whole(none);
	@tracked exporting = false;

	drop = new Drop('image/*', (file) => void this.load(file));
	#loading = 0;

	constructor(owner: Owner, args: object) {
		super(owner, args);
		const query = new URLSearchParams(window.location.search);
		const [x, y, width, height] = (query.get('pasteCrop') ?? '')
			.split(',')
			.map(Number);
		if (query.has('pasteSample'))
			void drawnSample()
				.then((file) => this.load(file))
				.then(() => {
					if (height) {
						this.setCrop({
							x: x!,
							y: y!,
							width: width!,
							height,
						});
						this.settle();
					}
				});
		registerDestructor(this, () => {
			if (this.pasted) URL.revokeObjectURL(this.pasted.url);
		});
	}

	get aspect() {
		const { width, height } = this.pasted?.pixels ?? none;
		return height > 0
			? Math.min(Math.max(width / height, 0.75), 1.5)
			: 4 / 3;
	}

	get kind() {
		return this.pasted
			? extensionFor(this.pasted.type).toUpperCase()
			: '';
	}

	get pixelsText() {
		const { width, height } = this.pasted?.pixels ?? none;
		return `${width} × ${height} px`;
	}

	get isCropped() {
		return !!this.pasted && !isWhole(this.crop, this.pasted.pixels);
	}

	get tiles() {
		const loaded = !!this.pasted;
		const dash = '—';
		const { x, y, width, height } = this.crop;
		return [
			{
				label: 'Kích thước cắt',
				value: loaded
					? `${Math.round(width)} × ${Math.round(height)} px`
					: dash,
			},
			{
				label: 'Độ lệch',
				value: loaded
					? `${Math.round(x)}, ${Math.round(y)}`
					: dash,
			},
		];
	}

	get exportDisabled() {
		return !this.pasted || this.exporting;
	}

	load = async (file: Blob) => {
		if (!file.type.startsWith('image/')) return;
		const run = ++this.#loading;
		const url = URL.createObjectURL(file);
		const image = new Image();
		image.src = url;
		try {
			await image.decode();
		} catch {
			URL.revokeObjectURL(url);
			return;
		}
		if (run !== this.#loading || isDestroying(this)) {
			URL.revokeObjectURL(url);
			return;
		}
		if (this.pasted) URL.revokeObjectURL(this.pasted.url);
		const pixels = {
			width: image.naturalWidth,
			height: image.naturalHeight,
		};
		this.pasted = { file, type: file.type, url, image, pixels };
		this.crop = whole(pixels);
	};

	paste = async () => {
		try {
			for (const item of await navigator.clipboard.read()) {
				const type = item.types.find((t) =>
					t.startsWith('image/'),
				);
				if (!type) continue;
				await this.load(await item.getType(type));
				return;
			}
		} catch {
			return;
		}
	};

	clear = () => {
		this.#loading++;
		if (this.pasted) URL.revokeObjectURL(this.pasted.url);
		this.pasted = undefined;
		this.crop = whole(none);
	};

	setCrop = (crop: Rect) => (this.crop = crop);

	settle = () => (this.crop = integral(this.crop));

	reset = () => {
		if (this.pasted) this.crop = whole(this.pasted.pixels);
	};

	#png(): Promise<Blob | null> {
		const { pasted } = this;
		if (!pasted) return Promise.resolve(null);
		const { x, y, width, height } = this.crop;
		const canvas = document.createElement('canvas');
		canvas.width = width;
		canvas.height = height;
		const context = canvas.getContext('2d');
		if (!context) return Promise.resolve(null);
		context.drawImage(
			pasted.image,
			x,
			y,
			width,
			height,
			0,
			0,
			width,
			height,
		);
		return new Promise((resolve) =>
			canvas.toBlob(resolve, 'image/png'),
		);
	}

	async #exported(use: (blob: Blob) => Promise<void> | void) {
		if (this.exportDisabled) return;
		this.exporting = true;
		try {
			const blob = await this.#png();
			if (blob) await use(blob);
		} finally {
			this.exporting = false;
		}
	}

	copy = () =>
		this.#exported(async (blob) => {
			try {
				await navigator.clipboard.write([
					new ClipboardItem({
						'image/png': blob,
					}),
				]);
			} catch {
				return;
			}
			this.toast.show();
		});

	save = () => {
		const { pasted } = this;
		if (!pasted || this.exporting) return;
		if (!this.isCropped) {
			downloadBlob(
				pasted.file,
				downloadName(new Date(), pasted.type),
			);
			return;
		}
		void this.#exported((blob) =>
			downloadBlob(
				blob,
				downloadName(new Date(), 'image/png'),
			),
		);
	};

	<template>
		<CanonSplit
			class="paste-image"
			@halves={{true}}
			@collapsesTo={{240}}
			{{filePaste this.load accept="image/*"}}
			{{on "dragover" this.drop.enter}}
			{{on "dragleave" this.drop.leave}}
			{{on "drop" this.drop.drop}}
		>
			<:sidebar>
				<CanonCanvas
					@aspect={{this.aspect}}
					@background="var(--canon-muted)"
					@pattern={{true}}
				>
					<Picture
						@url={{this.pasted.url}}
						@pixels={{if
							this.pasted
							this.pasted.pixels
							none
						}}
						@crop={{this.crop}}
						@over={{this.drop.over}}
						@onFile={{this.load}}
						@onCrop={{this.setCrop}}
						@onSettle={{this.settle}}
					/>
				</CanonCanvas>
			</:sidebar>
			<:main>
				<CanonRows @framed={{true}}>
					<CanonHeading @text="Ảnh đã dán" />
					{{#if this.pasted}}
						<CanonRow
							class="pi-file"
							@title={{this.kind}}
							@detail={{this.pixelsText}}
							@form="flush"
						>
							<CanonButton
								@kind="cell"
								@text="Xóa"
								@icon={{Trash}}
								@onClick={{this.clear}}
							/>
						</CanonRow>
					{{/if}}
					<CanonGrid>
						<CanonButton
							class="pi-paste"
							@text="Dán"
							@icon={{Paste}}
							@onClick={{this.paste}}
						/>
					</CanonGrid>
				</CanonRows>
				<CanonRows @framed={{true}}>
					<CanonHeading @text="Cắt ảnh" />
					<CanonTiles @items={{this.tiles}} />
					<CanonGrid>
						<CanonButton
							class="pi-reset"
							@text="Đặt lại"
							@icon={{Reset}}
							@disabled={{if
								this.isCropped
								false
								true
							}}
							@onClick={{this.reset}}
						/>
					</CanonGrid>
				</CanonRows>
				<CanonRows @framed={{true}}>
					<CanonHeading @text="Đầu ra" />
					<CanonGrid>
						<CanonButton
							class="pi-copy"
							@text="Sao chép"
							@icon={{Copy}}
							@disabled={{this.exportDisabled}}
							@onClick={{this.copy}}
						/>
						<CanonButton
							class="pi-save"
							@kind="primary"
							@text={{passAlong
								"Tải xuống"
							}}
							@icon={{Save}}
							@iconStyle="oversized"
							@disabled={{this.exportDisabled}}
							@onClick={{this.save}}
						/>
					</CanonGrid>
					{{#if this.exporting}}
						<CanonRow @title="Đang xử lý…">
							<CanonLoader
								@cell={{5}}
								@gap={{1}}
							/>
						</CanonRow>
					{{/if}}
				</CanonRows>
				<p class="pi-credit">Contributed by
					@himanshubalani</p>
			</:main>
		</CanonSplit>
	</template>
}

