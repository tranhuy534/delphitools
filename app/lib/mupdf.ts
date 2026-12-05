import type * as Mupdf from 'mupdf';
import { rawImport } from 'hack-vn/lib/raw-import';

let mupdf: Promise<typeof Mupdf> | null = null;

// self-hosted, outside bundling
export function getMupdf(): Promise<typeof Mupdf> {
	mupdf ??= rawImport<typeof Mupdf>('/mupdf/mupdf.js');
	return mupdf;
}
