import Component from '@glimmer/component';
import type { CanonPlacement } from 'hackvncanon/lib/popover';
import { Cell } from 'hack-vn/components/substrata/editor/cells';
import { activeDoc, subscribeActive } from 'hack-vn/lib/errata/active';
import { TrackedExternal } from 'hack-vn/lib/tracked-external';

export default class UndoCells extends Component<{
	Args: { tip?: CanonPlacement };
}> {
	noUndo = new TrackedExternal(
		subscribeActive,
		() => !(activeDoc()?.canUndo() ?? false),
	);
	noRedo = new TrackedExternal(
		subscribeActive,
		() => !(activeDoc()?.canRedo() ?? false),
	);

	willDestroy() {
		super.willDestroy();
		this.noUndo.unsubscribe();
		this.noRedo.unsubscribe();
	}

	undo = () => activeDoc()?.undo();
	redo = () => activeDoc()?.redo();

	<template>
		<Cell
			@tip={{@tip}}
			@label="Hoàn tác"
			@icon="undo-2"
			@disabled={{this.noUndo.current}}
			@onClick={{this.undo}}
		/>
		<Cell
			@tip={{@tip}}
			@label="Làm lại"
			@icon="redo-2"
			@disabled={{this.noRedo.current}}
			@onClick={{this.redo}}
		/>
	</template>
}

