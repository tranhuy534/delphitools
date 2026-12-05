import Component from '@glimmer/component';
import { modifier } from 'ember-modifier';
import RingView from 'hack-vn/components/substrata/colour/ring-view';
import ColourCaption from 'hack-vn/components/substrata/colour/caption';
import { editorUi } from 'hack-vn/lib/substrata/editor-ui';

export default class ColourRing extends Component<{
	Args: { phone: boolean };
}> {
	toTray = modifier((_el: HTMLElement, [open]: [boolean]) => {
		if (!open) return;
		queueMicrotask(() => {
			editorUi.ringOpen = false;
			if (!editorUi.isOpen('colour'))
				editorUi.toggle('colour', true);
		});
	});

	<template>
		{{#if @phone}}
			<span hidden {{this.toTray editorUi.ringOpen}}></span>
		{{else}}
			<RingView />
		{{/if}}
		<ColourCaption @phone={{@phone}} />
	</template>
}
