import Component from '@glimmer/component';
import { LinkTo } from '@ember/routing';
import CanonDialog from 'hackvncanon/components/canon-dialog';
import CanonSheet from 'hackvncanon/components/canon-sheet';
import AboutHackvnBody from 'hack-vn/components/about-hackvn';
import { VERSION } from 'hack-vn/lib/build-flags';
import { ensureScene } from 'hack-vn/lib/substrata/file-ops';
import {
	closeModal,
	getOpenModal,
	subscribeModal,
} from 'hack-vn/lib/substrata/modal';
import { editorUi } from 'hack-vn/lib/substrata/editor-ui';
import { TrackedExternal } from 'hack-vn/lib/tracked-external';
import CanvasSizeForm from './canvas-size-form';
import FormPopover from './form-popover';
import Onboarding from './onboarding';
import RenameForm from './rename-form';
import Shortcuts from './shortcuts';
import StrataHelp from './strata-help';
import { anchorFor, pageState } from './page-state';
import './pages.css';

export default class Sheets extends Component<{ Args: { phone: boolean } }> {
	open = new TrackedExternal(subscribeModal, getOpenModal);

	willDestroy() {
		super.willDestroy();
		this.open.unsubscribe();
		closeModal();
	}

	is = (id: string) => this.open.current === id;

	anchor = () => anchorFor('Menu', pageState.anchor);

	done = () => {
		pageState.anchor = null;
		closeModal();
	};

	created = () => {
		this.done();
		editorUi.galleryOpen = false;
	};

	closeIf = (id: string) => () => {
		if (this.open.current === id) this.done();
	};

	closeNew = () => {
		if (this.open.current !== 'new-scene') return;
		this.done();
		ensureScene();
	};

	closeRename = () => {
		pageState.anchor = null;
		pageState.closeRename();
	};

	<template>
		<FormPopover
			@open={{this.is "canvas-size"}}
			@phone={{@phone}}
			@label="Kích thước khung vẽ"
			@anchor={{this.anchor}}
			@onClose={{this.closeIf "canvas-size"}}
		>
			<CanvasSizeForm @onDone={{this.done}} />
		</FormPopover>
		<FormPopover
			@open={{this.is "new-scene"}}
			@phone={{@phone}}
			@label="Tạo mới"
			@anchor={{this.anchor}}
			@placement={{if pageState.anchor "top" "left-start"}}
			@onClose={{this.closeNew}}
		>
			<CanvasSizeForm
				@new={{true}}
				@onDone={{this.created}}
			/>
		</FormPopover>
		<FormPopover
			@open={{if pageState.rename true false}}
			@phone={{@phone}}
			@label="Đổi tên"
			@anchor={{this.anchor}}
			@placement="bottom"
			@onClose={{this.closeRename}}
		>
			{{#if pageState.rename}}
				<RenameForm
					@target={{pageState.rename}}
					@onDone={{this.closeRename}}
				/>
			{{/if}}
		</FormPopover>
		<Onboarding @open={{this.is "onboarding"}} @phone={{@phone}} />
		<StrataHelp
			@open={{this.is "strata-help"}}
			@phone={{@phone}}
			@onClose={{this.closeIf "strata-help"}}
		/>
		{{#let (if @phone CanonSheet CanonDialog) as |Frame|}}
			<Frame
				class="sub-pg-dialog"
				@open={{this.is "shortcuts"}}
				@title="Phím tắt"
				@onClose={{this.closeIf "shortcuts"}}
			>
				<Shortcuts />
			</Frame>
			<Frame
				class="sub-pg-dialog"
				@open={{this.is "about-substrata"}}
				@title="Giới thiệu Substrata"
				@onClose={{this.closeIf "about-substrata"}}
			>
				<div class="sub-pg-about">
					<p>beta</p>
					<p>
						Substrata là trình chỉnh sửa ảnh đơn giản
						trên trình duyệt, được xây dựng dựa trên
						Fabric.JS.
					</p>
					<LinkTo
						@route="index"
					>HACK.vn</LinkTo>
				</div>
			</Frame>
			<Frame
				class="sub-pg-dialog is-wide"
				@open={{this.is "about-hackvn"}}
				@title="Giới thiệu HACK.vn"
				@onClose={{this.closeIf "about-hackvn"}}
			>
				<div class="sub-pg-about"><AboutHackvnBody
					/></div>
			</Frame>
		{{/let}}
	</template>
}

