/* pdf needs external engine */

export type FormatKind = 'text' | 'binary' | 'pdf';

export interface PandocFormat {
	/** pandoc -f/-t identifier */
	id: string;
	label: string;
	subtitle: string;
	/** download extension, no dot */
	ext: string;
	kind: FormatKind;
	tier: 1 | 2;
	input: boolean;
	output: boolean;
}

export const AUTO_DETECT = 'auto';

// prettier-ignore
export const FORMATS: PandocFormat[] = [
	{ id: 'markdown', label: 'Markdown', subtitle: 'Markdown mở rộng của Pandoc', ext: 'md', kind: 'text', tier: 1, input: true, output: true },
	{ id: 'gfm', label: 'Markdown (GitHub)', subtitle: 'GFM — bảng, tác vụ, chú thích cuối trang', ext: 'md', kind: 'text', tier: 1, input: true, output: true },
	{ id: 'commonmark', label: 'Markdown (CommonMark)', subtitle: 'Chuẩn CommonMark nghiêm ngặt', ext: 'md', kind: 'text', tier: 1, input: true, output: true },
	{ id: 'html', label: 'HTML', subtitle: 'Trang web hoặc đoạn HTML · .html', ext: 'html', kind: 'text', tier: 1, input: true, output: true },
	{ id: 'pdf', label: 'PDF', subtitle: 'In thành PDF — qua trình duyệt', ext: 'pdf', kind: 'pdf', tier: 1, input: false, output: true },
	{ id: 'docx', label: 'Word', subtitle: 'Microsoft Word · .docx', ext: 'docx', kind: 'binary', tier: 1, input: true, output: true },
	{ id: 'odt', label: 'OpenDocument', subtitle: 'LibreOffice / OpenOffice · .odt', ext: 'odt', kind: 'binary', tier: 1, input: true, output: true },
	{ id: 'rtf', label: 'Văn bản có định dạng', subtitle: 'Định dạng văn bản phong phú · .rtf', ext: 'rtf', kind: 'text', tier: 1, input: false, output: true },
	{ id: 'epub', label: 'EPUB', subtitle: 'Sách điện tử · .epub', ext: 'epub', kind: 'binary', tier: 1, input: true, output: true },
	{ id: 'latex', label: 'LaTeX', subtitle: 'Mã nguồn TeX · .tex', ext: 'tex', kind: 'text', tier: 1, input: true, output: true },
	{ id: 'plain', label: 'Văn bản thuần', subtitle: 'Văn bản không định dạng · .txt', ext: 'txt', kind: 'text', tier: 1, input: false, output: true },

	{ id: 'rst', label: 'reStructuredText', subtitle: 'Tài liệu Python · .rst', ext: 'rst', kind: 'text', tier: 2, input: true, output: true },
	{ id: 'org', label: 'Org mode', subtitle: 'Emacs Org · .org', ext: 'org', kind: 'text', tier: 2, input: true, output: true },
	{ id: 'mediawiki', label: 'MediaWiki', subtitle: 'Cú pháp đánh dấu của Wikipedia', ext: 'wiki', kind: 'text', tier: 2, input: true, output: true },
	{ id: 'textile', label: 'Textile', subtitle: 'Cú pháp đánh dấu Textile', ext: 'textile', kind: 'text', tier: 2, input: true, output: true },
	{ id: 'asciidoc', label: 'AsciiDoc', subtitle: 'AsciiDoc · .adoc', ext: 'adoc', kind: 'text', tier: 2, input: false, output: true },
	{ id: 'docbook', label: 'DocBook', subtitle: 'XML DocBook', ext: 'dbk', kind: 'text', tier: 2, input: true, output: true },
	{ id: 'jats', label: 'JATS', subtitle: 'XML bài báo khoa học', ext: 'xml', kind: 'text', tier: 2, input: true, output: true },
	{ id: 'typst', label: 'Typst', subtitle: 'Cú pháp đánh dấu Typst · .typ', ext: 'typ', kind: 'text', tier: 2, input: true, output: true },
	{ id: 'ipynb', label: 'Jupyter', subtitle: 'Sổ tay Jupyter · .ipynb', ext: 'ipynb', kind: 'text', tier: 2, input: true, output: true },
	{ id: 'json', label: 'JSON của Pandoc', subtitle: 'Cây cú pháp trừu tượng', ext: 'json', kind: 'text', tier: 2, input: true, output: true },
	{ id: 'native', label: 'Định dạng gốc Pandoc', subtitle: 'Cây cú pháp Haskell', ext: 'native', kind: 'text', tier: 2, input: true, output: true },
	{ id: 'man', label: 'Trang hướng dẫn man', subtitle: 'Tài liệu Unix · roff', ext: 'man', kind: 'text', tier: 2, input: false, output: true },
	{ id: 'pptx', label: 'PowerPoint', subtitle: 'Trang trình chiếu · .pptx', ext: 'pptx', kind: 'binary', tier: 2, input: false, output: true },
	{ id: 'revealjs', label: 'reveal.js', subtitle: 'Bộ trình chiếu HTML', ext: 'html', kind: 'text', tier: 2, input: false, output: true },
	{ id: 'beamer', label: 'Beamer', subtitle: 'Trang trình chiếu LaTeX', ext: 'tex', kind: 'text', tier: 2, input: false, output: true },
];

const BY_ID = new Map(FORMATS.map((f) => [f.id, f]));

export function getFormat(id: string): PandocFormat | undefined {
	return BY_ID.get(id);
}

export const inputFormats = FORMATS.filter((f) => f.input);
export const outputFormats = FORMATS.filter((f) => f.output);

export function guessFormatFromFilename(filename: string): string | null {
	const ext = filename.split('.').pop()?.toLowerCase() ?? '';
	const map: Record<string, string> = {
		md: 'markdown',
		markdown: 'markdown',
		mdown: 'markdown',
		html: 'html',
		htm: 'html',
		docx: 'docx',
		odt: 'odt',
		epub: 'epub',
		tex: 'latex',
		latex: 'latex',
		rst: 'rst',
		org: 'org',
		wiki: 'mediawiki',
		textile: 'textile',
		rtf: 'rtf',
		json: 'json',
		native: 'native',
		ipynb: 'ipynb',
		typ: 'typst',
		dbk: 'docbook',
		docbook: 'docbook',
	};
	return map[ext] ?? null;
}

/* pandoc error "received binary data" is cryptic */
const UNREADABLE_INPUT: Record<string, string> = {
	pdf: 'PDF',
	png: 'ảnh PNG',
	jpg: 'ảnh JPEG',
	jpeg: 'ảnh JPEG',
	gif: 'ảnh GIF',
	webp: 'ảnh WebP',
	svg: 'ảnh SVG',
	bmp: 'ảnh',
	tif: 'ảnh',
	tiff: 'ảnh',
	ico: 'biểu tượng',
	heic: 'ảnh',
	avif: 'ảnh',
	zip: 'tệp nén ZIP',
	gz: 'tệp nén',
	tar: 'tệp nén',
	rar: 'tệp nén',
	'7z': 'tệp nén',
	xlsx: 'bảng tính Excel',
	xls: 'bảng tính Excel',
	pptx: 'tệp PowerPoint',
	ppt: 'tệp PowerPoint',
	key: 'tệp Keynote',
	pages: 'tài liệu Pages',
	numbers: 'bảng tính Numbers',
	mp3: 'tệp âm thanh',
	wav: 'tệp âm thanh',
	mp4: 'tệp video',
	mov: 'tệp video',
};

export function unreadableInputLabel(filename: string): string | null {
	const ext = filename.split('.').pop()?.toLowerCase() ?? '';
	return UNREADABLE_INPUT[ext] ?? null;
}

export function guessFormatFromContent(text: string): string {
	const t = text.replace(/^\uFEFF/, '').trimStart();
	if (!t) return 'markdown';
	if (/^\{[\s\S]*"(pandoc-api-version|blocks)"/.test(t)) return 'json';
	if (/\\documentclass|\\begin\s*\{document\}|\\section\s*\{/.test(t))
		return 'latex';
	if (
		/^<(\?xml|!doctype html|html|head|body|div|p|h[1-6]|article|section|table|ul|ol)[\s>/]/i.test(
			t,
		)
	)
		return 'html';
	if (/^#\+(title|options|begin_src|author)\b/im.test(t)) return 'org';
	// a markdown rule and fence otherwise pass the rst test below
	if (/^(#{1,6}\s|```)/m.test(t)) return 'markdown';
	if (/^\.\.\s+\w+::|^={3,}\s*$|^-{3,}\s*$/m.test(t) && /::|`{2}/.test(t))
		return 'rst';
	return 'markdown';
}
