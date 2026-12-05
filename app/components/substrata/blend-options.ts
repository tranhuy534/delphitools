import type { BlendMode } from 'hack-vn/lib/substrata/doc-model';

export const BLEND_OPTIONS: { value: BlendMode; label: string }[] = [
	{ value: 'source-over', label: 'Bình thường' },
	{ value: 'multiply', label: 'Nhân' },
	{ value: 'screen', label: 'Màn hình' },
	{ value: 'overlay', label: 'Lớp phủ' },
	{ value: 'darken', label: 'Làm tối' },
	{ value: 'lighten', label: 'Làm sáng' },
	{ value: 'color-dodge', label: 'Làm sáng màu' },
	{ value: 'color-burn', label: 'Làm tối màu' },
	{ value: 'hard-light', label: 'Ánh sáng mạnh' },
	{ value: 'soft-light', label: 'Ánh sáng dịu' },
	{ value: 'difference', label: 'Hiệu số' },
	{ value: 'exclusion', label: 'Loại trừ' },
	{ value: 'hue', label: 'Sắc độ' },
	{ value: 'saturation', label: 'Độ bão hòa' },
	{ value: 'color', label: 'Màu sắc' },
	{ value: 'luminosity', label: 'Độ sáng' },
];
