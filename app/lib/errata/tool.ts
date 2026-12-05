import { channel } from 'hack-vn/lib/channel';
import type { ShapeKind } from './doc-model';

export type ToolId =
	| 'select'
	| 'content'
	| 'crop'
	| 'text'
	| 'ink'
	| 'shape'
	| 'highlight'
	| 'image'
	| 'signature'
	| 'field'
	| 'redact'
	| 'comment';

export interface ToolSettings {
	colour: string;
	highlightColour: string;
	strokeWidth: number;
	fontSize: number;
	shape: Exclude<ShapeKind, 'highlight'>;
}

export interface ToolEntry {
	id: ToolId;
	icon: string;
	key: string;
	label: string;
}

export const TOOL_ORDER: readonly ToolEntry[] = [
	{ id: 'select', icon: 'mouse-pointer-2', key: 'V', label: 'Chọn' },
	{
		id: 'content',
		icon: 'square-dashed-mouse-pointer',
		key: 'E',
		label: 'Sửa',
	},
	{ id: 'text', icon: 'type', key: 'T', label: 'Văn bản' },
	{ id: 'ink', icon: 'pen', key: 'P', label: 'Bút vẽ' },
	{ id: 'shape', icon: 'square', key: 'S', label: 'Hình dạng' },
	{ id: 'highlight', icon: 'highlighter', key: 'H', label: 'Tô sáng' },
	{ id: 'image', icon: 'image-plus', key: 'I', label: 'Ảnh' },
	{ id: 'signature', icon: 'signature', key: 'G', label: 'Chữ ký' },
];

export const activeTool = channel<ToolId>('select');

export const toolSettings = channel<ToolSettings>({
	colour: '#d1242f',
	highlightColour: '#ffe600',
	strokeWidth: 3,
	fontSize: 14,
	shape: 'rect',
});

export function updateToolSettings(patch: Partial<ToolSettings>): void {
	toolSettings.set({ ...toolSettings.get(), ...patch });
}
