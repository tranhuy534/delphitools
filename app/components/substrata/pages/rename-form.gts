import Component from '@glimmer/component';
import { on } from '@ember/modifier';
import CanonButton from 'hackvncanon/components/canon-button';
import CanonHeading from 'hackvncanon/components/canon-heading';
import CanonTextCell from 'hackvncanon/components/canon-text-cell';
import { IconSvg } from 'hack-vn/components/icon';
import { renameProject } from 'hack-vn/lib/substrata/projects';
import type { RenameTarget } from './page-state';

interface Signature {
	Args: { target: RenameTarget; onDone: () => void };
}

export default class RenameForm extends Component<Signature> {
	draft = this.args.target.name;

	edit = (value: string) => {
		this.draft = value;
	};

	apply = () => {
		const name = this.draft.trim();
		if (name && name !== this.args.target.name.trim())
			void renameProject(this.args.target.id, name).then(
				this.args.target.after,
			);
		this.args.onDone();
	};

	enter = (e: KeyboardEvent) => {
		if (e.key === 'Enter') this.apply();
	};

	<template>
		<CanonHeading @text="Đổi tên" />
		<CanonTextCell
			class="sub-pg-name"
			@value={{@target.name}}
			@placeholder="Cảnh chưa có tên"
			@onChange={{this.edit}}
			aria-label="Tên"
			data-autofocus
			{{on "keydown" this.enter}}
		/>
		<CanonButton
			class="sub-pg-primary"
			@kind="primary"
			@text="Đổi tên"
			@icon={{component IconSvg name="check"}}
			@onClick={{this.apply}}
		/>
	</template>
}

