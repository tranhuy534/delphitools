import type { EffectPhase } from './doc-model';
import type { FxDefinition, ParamSpec } from './param-spec';

export interface EffectDefinition extends FxDefinition {
	phase: EffectPhase;
}

const colour = (key: string, label: string, def: string): ParamSpec => ({
	kind: 'colour',
	key,
	label,
	default: def,
});

const offset = (key: string, label: string, def: number): ParamSpec => ({
	kind: 'stepper',
	key,
	label,
	min: -500,
	max: 500,
	step: 1,
	default: def,
	unit: 'px',
});

export const EFFECT_REGISTRY: Record<string, EffectDefinition> = {
	'drop-shadow': {
		type: 'drop-shadow',
		phase: 'outer',
		label: 'Đổ bóng',
		params: [
			colour('colour', 'Màu sắc', '#000000'),
			{
				kind: 'slider',
				key: 'opacity',
				label: 'Độ mờ',
				min: 0,
				max: 100,
				step: 1,
				default: 35,
				unit: '%',
			},
			{
				kind: 'slider',
				key: 'blur',
				label: 'Độ nhòe',
				min: 0,
				max: 250,
				step: 1,
				default: 24,
				unit: 'px',
			},
			offset('offsetX', 'Lệch ngang', 8),
			offset('offsetY', 'Lệch dọc', 8),
			{
				kind: 'slider',
				key: 'spread',
				label: 'Độ lan',
				min: 0,
				max: 100,
				step: 1,
				default: 0,
				unit: 'px',
			},
		],
	},
	'outer-glow': {
		type: 'outer-glow',
		phase: 'outer',
		label: 'Phát sáng ngoài',
		params: [
			colour('colour', 'Màu sắc', '#ffffff'),
			{
				kind: 'slider',
				key: 'blur',
				label: 'Độ nhòe',
				min: 0,
				max: 250,
				step: 1,
				default: 40,
				unit: 'px',
			},
			{
				kind: 'slider',
				key: 'intensity',
				label: 'Cường độ',
				min: 0,
				max: 100,
				step: 1,
				default: 50,
				unit: '%',
			},
		],
	},
	// renderer splits stroke phases
	stroke: {
		type: 'stroke',
		phase: 'outer',
		label: 'Viền',
		params: [
			colour('colour', 'Màu sắc', '#000000'),
			{
				kind: 'stepper',
				key: 'width',
				label: 'Độ rộng',
				min: 1,
				max: 100,
				step: 1,
				default: 2,
				unit: 'px',
			},
			{
				kind: 'select',
				key: 'position',
				label: 'Vị trí',
				default: 'outer',
				options: [
					{ value: 'outer', label: 'Ngoài' },
					{ value: 'centre', label: 'Giữa' },
					{ value: 'inner', label: 'Trong' },
				],
			},
		],
	},
	'inner-shadow': {
		type: 'inner-shadow',
		phase: 'inner',
		label: 'Đổ bóng trong',
		params: [
			colour('colour', 'Màu sắc', '#000000'),
			{
				kind: 'slider',
				key: 'opacity',
				label: 'Độ mờ',
				min: 0,
				max: 100,
				step: 1,
				default: 35,
				unit: '%',
			},
			{
				kind: 'slider',
				key: 'blur',
				label: 'Độ nhòe',
				min: 0,
				max: 250,
				step: 1,
				default: 18,
				unit: 'px',
			},
			offset('offsetX', 'Lệch ngang', 6),
			offset('offsetY', 'Lệch dọc', 6),
		],
	},
	'inner-glow': {
		type: 'inner-glow',
		phase: 'inner',
		label: 'Phát sáng trong',
		params: [
			colour('colour', 'Màu sắc', '#ffffff'),
			{
				kind: 'slider',
				key: 'blur',
				label: 'Độ nhòe',
				min: 0,
				max: 250,
				step: 1,
				default: 24,
				unit: 'px',
			},
			{
				kind: 'slider',
				key: 'intensity',
				label: 'Cường độ',
				min: 0,
				max: 100,
				step: 1,
				default: 50,
				unit: '%',
			},
		],
	},
	'colour-overlay': {
		type: 'colour-overlay',
		phase: 'inner',
		label: 'Lớp phủ màu',
		params: [
			colour('colour', 'Màu sắc', '#000000'),
			{
				kind: 'slider',
				key: 'opacity',
				label: 'Độ mờ',
				min: 0,
				max: 100,
				step: 1,
				default: 100,
				unit: '%',
			},
		],
	},
	// process before effects
	'remove-background': {
		type: 'remove-background',
		phase: 'inner',
		label: 'Xóa nền',
		params: [],
	},
};

export const getEffectDef = (type: string): EffectDefinition | undefined =>
	EFFECT_REGISTRY[type];
