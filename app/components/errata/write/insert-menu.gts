import {
	coverPage,
	insertField,
	insertNote,
	insertToc,
	run,
} from 'hack-vn/lib/errata/write/editor';
import { insertPageBreak } from 'hack-vn/lib/errata/write/model';
import { focusEditor, writePanel } from 'hack-vn/lib/errata/write/view';
import type { FieldKind, NoteRef } from 'hack-vn/lib/errata/write/types';

export const FIELDS: { kind: FieldKind; text: string }[] = [
	{ kind: 'page', text: 'Số trang' },
	{ kind: 'pages', text: 'Tổng số trang' },
	{ kind: 'date', text: 'Ngày' },
	{ kind: 'title', text: 'Tiêu đề' },
	{ kind: 'section', text: 'Phần' },
];

export const inserts = {
	cover: () => {
		coverPage();
		focusEditor();
	},
	pageBreak: () => {
		run((d, s) => insertPageBreak(d, s));
		focusEditor();
	},
	note: (kind: NoteRef['kind']) => {
		insertNote(kind);
		focusEditor();
	},
	contents: () => {
		insertToc();
		focusEditor();
	},
	numbers: () => writePanel.set('numbers'),
	field: (kind: FieldKind) => {
		insertField(kind);
		focusEditor();
	},
};
