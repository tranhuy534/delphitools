import type { Node as PMNode } from 'prosemirror-model';
import type { EditorView } from 'prosemirror-view';

export interface GutterField {
	id: string;
	label: string;
	render: (node: PMNode) => string;
}

function wordCount(node: PMNode): number {
	const text = node.textContent.trim();
	return text ? text.split(/\s+/).length : 0;
}

export const GUTTER_FIELDS: GutterField[] = [
	{ id: 'words', label: 'từ', render: (n) => String(wordCount(n)) },
	{
		id: 'chars',
		label: 'ký tự',
		render: (n) => String(n.textContent.length),
	},
];

export function blockType(node: PMNode): string {
	switch (node.type.name) {
		case 'heading':
			return `TIÊU ĐỀ ${node.attrs.level as number}`;
		case 'paragraph':
			return 'ĐOẠN VĂN';
		case 'bullet_list':
			return 'DANH SÁCH GẠCH ĐẦU DÒNG';
		case 'ordered_list':
			return 'DANH SÁCH ĐÁNH SỐ';
		case 'blockquote':
			return 'TRÍCH DẪN';
		case 'code_block':
			return 'MÃ';
		case 'table':
			return 'BẢNG';
		case 'horizontal_rule':
			return 'ĐƯỜNG KẺ';
		case 'image':
			return 'ẢNH';
		default:
			return node.type.name.replace(/_/g, ' ').toUpperCase();
	}
}

export interface GutterRow {
	key: string;
	pos: number;
	top: number;
	type: string;
	fields: { id: string; label: string; value: string }[];
}

export function measureGutter(
	view: EditorView,
	enabledFields: string[],
): GutterRow[] {
	const rows: GutterRow[] = [];
	const enabled = new Set(enabledFields);
	const active = GUTTER_FIELDS.filter((f) => enabled.has(f.id));

	view.state.doc.forEach((node, offset, index) => {
		const dom = view.nodeDOM(offset);
		if (!(dom instanceof HTMLElement)) return;
		rows.push({
			key: `${index}-${node.type.name}`,
			pos: offset,
			top: dom.offsetTop,
			type: blockType(node),
			fields: active.map((f) => ({
				id: f.id,
				label: f.label,
				value: f.render(node),
			})),
		});
	});

	return rows;
}
