import Component from '@glimmer/component';
import { cached } from '@glimmer/tracking';
import { fn } from '@ember/helper';
import CanonButton from 'hackvncanon/components/canon-button';
import CanonHeading from 'hackvncanon/components/canon-heading';
import CanonRow from 'hackvncanon/components/canon-row';
import CanonSwitch from 'hackvncanon/components/canon-switch';
import { IconSvg } from 'hack-vn/components/icon';
import { setArtboard } from 'hack-vn/lib/substrata/artboard-ops';
import type { SubstrataDoc } from 'hack-vn/lib/substrata/doc-model';
import {
	update,
	updateTransient,
} from 'hack-vn/lib/substrata/doc-store';
import { openModal } from 'hack-vn/lib/substrata/modal';
import {
	getPersistenceEnabled,
	subscribePersistence,
} from 'hack-vn/lib/substrata/persistence-pref';
import {
	recolourStrata,
	templateColours,
} from 'hack-vn/lib/substrata/strata';
import { TrackedExternal } from 'hack-vn/lib/tracked-external';
import ColourWell from './colour-well';
import Fresh, { both } from './fresh';
import NumField from './num-field';

const setWidth = (width: number) => setArtboard({ width });
const setHeight = (height: number) => setArtboard({ height });
const setTransparent = (on: boolean) =>
	setArtboard({ background: on ? null : '#ffffff' });
const openCanvasSize = () => openModal('canvas-size');
const colourTitle = (index: number) => `Màu ${index + 1}`;

const setBackground = (background: string, transient: boolean) => {
	const apply = (doc: SubstrataDoc): SubstrataDoc => ({
		...doc,
		artboard: { ...doc.artboard, background },
		updatedAt: Date.now(),
	});
	if (transient) updateTransient(apply);
	else update(apply);
};

export default class ArtboardSection extends Component<{
	Args: { doc: SubstrataDoc };
}> {
	persist = new TrackedExternal(
		subscribePersistence,
		getPersistenceEnabled,
	);

	willDestroy() {
		super.willDestroy();
		this.persist.unsubscribe();
	}

	get artboard() {
		return this.args.doc.artboard;
	}

	get transparent() {
		return this.artboard.background === null;
	}

	get resolution() {
		return `${this.artboard.resolution} ppi`;
	}

	get layerCount() {
		return String(this.args.doc.layers.length);
	}

	get stored() {
		return this.persist.current ? 'Trên thiết bị' : 'Tắt';
	}

	@cached
	get palette(): string[] {
		return templateColours(this.args.doc);
	}

	recolour = (index: number, hex: string, transient: boolean) => {
		const from = this.palette[index];
		if (from) recolourStrata(from, hex, transient);
	};

	<template>
		<CanonHeading @text="Khung vẽ" />
		<CanonRow @title="Chiều rộng" @form="flush" as |titleId|>
			<NumField
				@value={{this.artboard.width}}
				@onCommit={{setWidth}}
				@min={{1}}
				@max={{20000}}
				@unit="px"
				@labelledBy={{titleId}}
			/>
		</CanonRow>
		<CanonRow @title="Chiều cao" @form="flush" as |titleId|>
			<NumField
				@value={{this.artboard.height}}
				@onCommit={{setHeight}}
				@min={{1}}
				@max={{20000}}
				@unit="px"
				@labelledBy={{titleId}}
			/>
		</CanonRow>
		<CanonRow @title="Trong suốt" as |titleId|>
			<Fresh @value={{this.transparent}} as |mine|>
				<CanonSwitch
					@on={{this.transparent}}
					@onChange={{both mine setTransparent}}
					aria-labelledby={{titleId}}
				/>
			</Fresh>
		</CanonRow>
		{{#unless this.transparent}}
			<CanonRow @title="Nền" @form="stacked">
				<ColourWell
					@hex={{if
						this.artboard.background
						this.artboard.background
						"#ffffff"
					}}
					@onApply={{setBackground}}
					@label="Nền"
				/>
			</CanonRow>
		{{/unless}}
		<CanonRow @title="Độ phân giải">
			<span class="sub-ip-fact">{{this.resolution}}</span>
		</CanonRow>
		<CanonRow @title="Số lớp">
			<span class="sub-ip-fact">{{this.layerCount}}</span>
		</CanonRow>
		<CanonRow @title="Lưu trữ">
			<span class="sub-ip-fact">{{this.stored}}</span>
		</CanonRow>
		<CanonButton
			class="sub-ip-wide"
			@kind="cell"
			@text="Kích thước khung vẽ…"
			@icon={{component IconSvg name="scaling"}}
			@onClick={{openCanvasSize}}
		/>
		{{#if this.palette.length}}
			<CanonHeading @text="Mẫu" />
			{{#each this.palette key="@index" as |hex index|}}
				<CanonRow
					@title={{colourTitle index}}
					@form="stacked"
				>
					<ColourWell
						@hex={{hex}}
						@onApply={{fn
							this.recolour
							index
						}}
						@label={{colourTitle index}}
					/>
				</CanonRow>
			{{/each}}
		{{/if}}
	</template>
}

