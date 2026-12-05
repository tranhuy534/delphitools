import Component from '@glimmer/component';
import { cached } from '@glimmer/tracking';
import { on } from '@ember/modifier';
import { eq, or } from 'ember-truth-helpers';
import CanonMenuCell from 'hackvncanon/components/canon-menu-cell';
import CanonSwitch from 'hackvncanon/components/canon-switch';
import ToolPanel, {
	Field,
	InputField,
	Segmented,
	livePreview,
	readText,
	type SegmentedOption,
} from 'hack-vn/components/errata/tool-panel';
import type {
	FieldObject,
	FieldType,
} from 'hack-vn/lib/errata/doc-model';
import {
	fieldDraft,
	parseOptions,
	setFieldDraft,
	type FieldDraft,
} from 'hack-vn/lib/errata/fields';
import {
	findObject,
	patchObjects,
	store,
} from 'hack-vn/lib/errata/store';
import { closeMode, onMode, selection } from 'hack-vn/lib/errata/ui';
import {
	getSourceWidgets,
	loadSourceWidgets,
	subscribeWidgets,
	widgetStandIns,
} from 'hack-vn/lib/errata/widgets';
import { TrackedExternal } from 'hack-vn/lib/tracked-external';
import './form-mode.css';

const TYPES: SegmentedOption<FieldType>[] = [
	{ value: 'text', icon: 'text-cursor-input', label: 'Văn bản' },
	{ value: 'checkbox', icon: 'square-check', label: 'Hộp kiểm' },
	{ value: 'radio', icon: 'circle-dot', label: 'Nút chọn' },
	{ value: 'dropdown', icon: 'chevrons-up-down', label: 'Danh sách thả xuống' },
	{ value: 'signature', icon: 'signature', label: 'Chữ ký' },
];

export default class FormPanel extends Component<{ Args: { open: boolean } }> {
	doc = new TrackedExternal(store.subscribe, store.getSnapshot);
	selected = new TrackedExternal(selection.subscribe, selection.get);
	draft = new TrackedExternal(fieldDraft.subscribe, fieldDraft.get);
	widgets = new TrackedExternal(subscribeWidgets, getSourceWidgets);
	#off = onMode('form', { enter: loadSourceWidgets });

	willDestroy() {
		super.willDestroy();
		this.doc.unsubscribe();
		this.selected.unsubscribe();
		this.draft.unsubscribe();
		this.widgets.unsubscribe();
		this.#off();
	}

	get target(): { pageId: string; field: FieldObject } | null {
		const ids = this.selected.current;
		const hit =
			ids.length === 1
				? findObject(this.doc.current, ids[0])
				: null;
		return hit?.object.kind === 'field'
			? { pageId: hit.page.id, field: hit.object }
			: null;
	}

	@cached
	get standIns() {
		const doc = this.doc.current;
		return doc
			? widgetStandIns(doc, this.widgets.current ?? [])
			: [];
	}

	get props(): FieldDraft {
		return this.target?.field ?? this.draft.current;
	}

	get choices(): string[] {
		return ['Không', ...this.props.options];
	}

	get choice(): number | undefined {
		const { value, options } = this.props;
		if (value === '') return 0;
		const i = options.indexOf(value);
		return i === -1 ? undefined : i + 1;
	}

	get checked() {
		return this.props.value !== '';
	}

	get optionsText() {
		return this.props.options.join(', ');
	}

	get duplicate() {
		const name = this.props.name;
		const count = (this.doc.current?.pages ?? []).reduce(
			(n, p) =>
				n +
				p.objects.filter(
					(o) =>
						o.kind === 'field' &&
						o.name === name,
				).length,
			0,
		);
		return name !== '' && count > (this.target ? 1 : 0);
	}

	patch = (changes: Partial<FieldDraft>) => {
		const t = this.target;
		if (t) patchObjects(t.pageId, new Map([[t.field.id, changes]]));
		else setFieldDraft(changes);
	};

	setType = (field: FieldType) => this.patch({ field, value: '' });
	setName = (name: string) => this.patch({ name: name.trim() });
	setValue = (value: string) => this.patch({ value: value.trim() });
	setChoice = (value: string) => this.patch({ value });
	setChecked = (on: boolean) => this.patch({ value: on ? 'on' : '' });
	setRequired = (required: boolean) => this.patch({ required });
	pickChoice = (index: number) =>
		this.setChoice(
			index === 0 ? '' : this.props.options[index - 1]!,
		);
	setOptions = (text: string) => {
		const options = parseOptions(text);
		this.patch({
			options,
			value: options.includes(this.props.value)
				? this.props.value
				: '',
		});
	};

	<template>
		<ToolPanel
			@open={{@open}}
			@mode="form"
			@icon="text-cursor-input"
			@label="Thiết lập biểu mẫu"
			@onApply={{closeMode}}
			@applyLabel="Xong"
			{{livePreview (if @open this.standIns)}}
		>
			<Field @label="Loại trường">
				<Segmented
					@options={{TYPES}}
					@value={{this.props.field}}
					@onChange={{this.setType}}
				/>
			</Field>
			<InputField @label="Tên">
				<input
					class="err-mode-input"
					aria-label="Tên"
					aria-invalid={{if
						this.duplicate
						"true"
						"false"
					}}
					placeholder={{this.props.field}}
					value={{this.props.name}}
					{{on "change" (readText this.setName)}}
				/>
			</InputField>
			{{#if
				(or
					(eq this.props.field "radio")
					(eq this.props.field "dropdown")
				)
			}}
				<InputField @label="Tùy chọn">
					<input
						class="err-mode-input"
						aria-label="Tùy chọn"
						placeholder="Một, Hai"
						value={{this.optionsText}}
						{{on
							"change"
							(readText
								this.setOptions
							)
						}}
					/>
				</InputField>
				<Field @label="Mặc định">
					<CanonMenuCell
						class="err-form-menu"
						@items={{this.choices}}
						@selected={{this.choice}}
						@label="Mặc định"
						@onChange={{this.pickChoice}}
					/>
				</Field>
			{{else if (eq this.props.field "text")}}
				<InputField @label="Mặc định">
					<input
						class="err-mode-input"
						aria-label="Mặc định"
						value={{this.props.value}}
						{{on
							"change"
							(readText this.setValue)
						}}
					/>
				</InputField>
			{{else if (eq this.props.field "checkbox")}}
				<InputField @label="Đã chọn">
					<CanonSwitch
						@on={{this.checked}}
						@onChange={{this.setChecked}}
						aria-label="Đã chọn"
					/>
				</InputField>
			{{/if}}
			<InputField @label="Bắt buộc">
				<CanonSwitch
					@on={{this.props.required}}
					@onChange={{this.setRequired}}
					aria-label="Bắt buộc"
				/>
			</InputField>
		</ToolPanel>
	</template>
}

