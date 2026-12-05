import Component from '@glimmer/component';
import { tracked } from '@glimmer/tracking';
import { on } from '@ember/modifier';
import { modifier } from 'ember-modifier';
import { Cell } from 'hack-vn/components/substrata/editor/cells';
import { editorUi } from 'hack-vn/lib/substrata/editor-ui';
import { ensureScene, startBlank } from 'hack-vn/lib/substrata/file-ops';
import {
	getPersistenceEnabled,
	setPersistenceEnabled,
	subscribePersistence,
} from 'hack-vn/lib/substrata/persistence-pref';
import { toast } from 'hack-vn/lib/substrata/toast';
import { TrackedExternal } from 'hack-vn/lib/tracked-external';
import { pageState } from './page-state';
import 'hack-vn/components/substrata/editor/tool-bar/tools.css';
import './pages.css';

const close = () => {
	editorUi.newOpen = false;
	ensureScene();
};

export default class NewStart extends Component {
	persist = new TrackedExternal(
		subscribePersistence,
		getPersistenceEnabled,
	);

	willDestroy() {
		super.willDestroy();
		this.persist.unsubscribe();
	}

	escape = modifier((el: HTMLElement) => {
		el.querySelector<HTMLElement>(
			'.sub-empty-card button',
		)?.focus();
		const onKey = (e: KeyboardEvent) => {
			const inDialog = (
				e.target as Element | null
			)?.closest?.('dialog, [role=dialog]:not(.sub-new)');
			if (e.key === 'Escape' && !inDialog) close();
		};
		window.addEventListener('keydown', onKey);
		return () => window.removeEventListener('keydown', onKey);
	});

	scratch = () => {
		editorUi.newOpen = false;
		pageState.anchor = null;
		startBlank();
	};

	templates = () => editorUi.openGallery('templates');

	@tracked hot = false;

	get offering() {
		return !this.persist.current;
	}

	get asking() {
		return this.offering && this.hot;
	}

	warm = () => (this.hot = true);
	cool = () => (this.hot = false);

	projects = () => {
		if (!this.offering) {
			editorUi.openGallery('projects');
			return;
		}
		setPersistenceEnabled(true);
		toast('saved');
	};

	<template>
		{{#if editorUi.newOpen}}
			<div
				class="sub-new"
				role="dialog"
				aria-label="Tạo mới"
				{{this.escape}}
			>
				<button
					type="button"
					class="sub-new-dismiss"
					aria-label="Đóng"
					tabindex="-1"
					{{on "click" close}}
				></button>
				<div class="sub-empty-card">
					<div class="sub-empty-actions">
						<Cell
							@label="Tạo trang trắng"
							@text="Tạo trang trắng"
							@icon="file-plus"
							@onClick={{this.scratch}}
						/>
						<Cell
							@label="Dùng mẫu"
							@text="Dùng mẫu"
							@icon="layout-template"
							@onClick={{this.templates}}
						/>
						<Cell
							class={{if
								this.offering
								"is-offer"
							}}
							@label={{if
								this.offering
								"Bật tính năng lưu?"
								"Mở dự án"
							}}
							@text={{if
								this.asking
								"Bật tính năng lưu?"
								"Mở dự án"
							}}
							@icon={{if
								this.asking
								"hard-drive"
								"folder-open"
							}}
							@onClick={{this.projects}}
							{{on
								"pointerenter"
								this.warm
							}}
							{{on
								"pointerleave"
								this.cool
							}}
							{{on "focus" this.warm}}
							{{on "blur" this.cool}}
						/>
					</div>
				</div>
			</div>
		{{/if}}
	</template>
}
