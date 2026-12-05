import type {
	PDFArray,
	PDFContext,
	PDFDict,
	PDFDocument,
	PDFObject,
} from 'pdf-lib';
import type { PDFDocumentProxy } from 'pdfjs-dist';
import { getPdfJs, loadPdfDocument } from 'hack-vn/lib/pdfjs';

type PdfLib = typeof import('pdf-lib');

const IMAGE_OBJECT_TIMEOUT_MS = 500;

/** 3mm bleed, in points */
const MIN_BLEED_PT = 8.5;

export type Severity = 'error' | 'warning' | 'info';

export type CheckCategory =
	| 'document'
	| 'geometry'
	| 'fonts'
	| 'colour'
	| 'images'
	| 'transparency';

export interface PreflightIssue {
	severity: Severity;
	category: CheckCategory;
	message: string;
	page?: number;
	details?: string;
	/** object bounds, viewport points at scale 1 */
	rects?: PageBox[];
}

export interface PageBox {
	x: number;
	y: number;
	width: number;
	height: number;
}

export interface PageInfo {
	number: number;
	width: number;
	height: number;
	mediaBox: PageBox;
	trimBox?: PageBox;
	bleedBox?: PageBox;
	cropBox?: PageBox;
}

export interface FontInfo {
	name: string;
	embedded: boolean;
	type?: string;
	/** font bytes; embedded only */
	data?: Uint8Array;
	/** download extension: .ttf/.otf/.pfb */
	extension?: string;
}

export interface PreflightReport {
	fileName: string;
	fileSize: number;
	pdfVersion: string;
	pageCount: number;
	encrypted: boolean;
	pages: PageInfo[];
	fonts: FontInfo[];
	issues: PreflightIssue[];
}

export const SEVERITY_ICON: Record<Severity, string> = {
	error: 'circle-x',
	warning: 'triangle-alert',
	info: 'info',
};

export const CATEGORIES: { id: CheckCategory; label: string }[] = [
	{ id: 'document', label: 'Tài liệu' },
	{ id: 'geometry', label: 'Hình học' },
	{ id: 'fonts', label: 'Phông chữ' },
	{ id: 'colour', label: 'Màu sắc' },
	{ id: 'images', label: 'Hình ảnh' },
	{ id: 'transparency', label: 'Độ trong suốt' },
];

const STANDARD_14_FONTS = new Set([
	'Courier',
	'Courier-Bold',
	'Courier-BoldOblique',
	'Courier-Oblique',
	'Helvetica',
	'Helvetica-Bold',
	'Helvetica-BoldOblique',
	'Helvetica-Oblique',
	'Symbol',
	'Times-Bold',
	'Times-BoldItalic',
	'Times-Italic',
	'Times-Roman',
	'ZapfDingbats',
]);

export function formatSize(bytes: number): string {
	if (bytes < 1024) return `${bytes} B`;
	if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
	return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function ptsToMm(pts: number): number {
	return pts * 0.352778;
}

export function plural(count: number): string {
	return count === 1 ? '' : 's';
}

// pdf.js: name or array
function colourSpaceName(value: unknown): string {
	return typeof value === 'string' ? value : JSON.stringify(value);
}

function asDict(
	lib: PdfLib,
	value: PDFObject | undefined,
	context: PDFContext,
): PDFDict | undefined {
	const resolved =
		value instanceof lib.PDFRef ? context.lookup(value) : value;
	return resolved instanceof lib.PDFDict ? resolved : undefined;
}

function dictAt(
	lib: PdfLib,
	dict: PDFDict,
	key: string,
	context: PDFContext,
): PDFDict | undefined {
	return asDict(lib, dict.get(lib.PDFName.of(key)), context);
}

// [llx lly urx ury]
function arrayToBox(lib: PdfLib, arr: PDFArray): PageBox {
	const nums: number[] = [];
	for (let i = 0; i < arr.size(); i++) {
		const val = arr.get(i);
		if (val instanceof lib.PDFNumber) nums.push(val.asNumber());
		else if (val instanceof lib.PDFRef) nums.push(0);
	}
	const [llx, lly, urx, ury] = nums;
	if (
		llx === undefined ||
		lly === undefined ||
		urx === undefined ||
		ury === undefined
	) {
		return { x: 0, y: 0, width: 612, height: 792 };
	}
	return {
		x: Math.min(llx, urx),
		y: Math.min(lly, ury),
		width: Math.abs(urx - llx),
		height: Math.abs(ury - lly),
	};
}

function boxAt(lib: PdfLib, dict: PDFDict, key: string): PageBox | undefined {
	const raw = dict.get(lib.PDFName.of(key));
	return raw instanceof lib.PDFArray ? arrayToBox(lib, raw) : undefined;
}

function extractFontData(
	lib: PdfLib,
	descriptor: PDFDict,
	context: PDFContext,
): { data: Uint8Array; extension: string } | null {
	// type 1, truetype, cff
	const entries: [string, string][] = [
		['FontFile', '.pfb'],
		['FontFile2', '.ttf'],
		['FontFile3', '.otf'],
	];

	for (const [key, ext] of entries) {
		const raw = descriptor.get(lib.PDFName.of(key));
		const streamObj =
			raw instanceof lib.PDFRef ? context.lookup(raw) : raw;

		if (streamObj instanceof lib.PDFRawStream) {
			try {
				return {
					data: lib
						.decodePDFRawStream(streamObj)
						.decode(),
					extension: ext,
				};
			} catch {
				try {
					return {
						data: streamObj.getContents(),
						extension: ext,
					};
				} catch {
					return null;
				}
			}
		}
		if (streamObj instanceof lib.PDFStream) {
			try {
				return {
					data: streamObj.getContents(),
					extension: ext,
				};
			} catch {
				return null;
			}
		}
	}
	return null;
}

function hasFontFile(lib: PdfLib, descriptor: PDFDict): boolean {
	return ['FontFile', 'FontFile2', 'FontFile3'].some(
		(key) => descriptor.get(lib.PDFName.of(key)) !== undefined,
	);
}

export async function analyseWithPdfLib(
	buffer: ArrayBuffer,
	fileName: string,
	fileSize: number,
): Promise<PreflightReport> {
	const lib = await import('pdf-lib');
	const issues: PreflightIssue[] = [];
	const pages: PageInfo[] = [];
	const fontsMap = new Map<string, FontInfo>();

	let doc: PDFDocument;
	try {
		doc = await lib.PDFDocument.load(buffer, {
			ignoreEncryption: true,
		});
	} catch {
		throw new Error('PARSE_ERROR');
	}

	const context = doc.context;
	const headerBytes = new Uint8Array(buffer.slice(0, 20));
	const headerStr = String.fromCharCode(...headerBytes);
	const pdfVersion = /%PDF-(\d+\.\d+)/.exec(headerStr)?.[1] ?? 'unknown';
	const preTransparency = parseFloat(pdfVersion) < 1.4;

	const encrypted = !!context.trailerInfo.Encrypt;
	if (encrypted) {
		issues.push({
			severity: 'error',
			category: 'document',
			message: 'PDF được mã hóa hoặc bị giới hạn bảo mật',
			details: 'Hầu hết quy trình in không thể xử lý PDF được mã hóa một cách ổn định. Hãy gỡ mã hóa trước khi gửi in.',
		});
	}

	const pdfPages = doc.getPages();
	const pageCount = pdfPages.length;

	if (pageCount === 0) {
		issues.push({
			severity: 'error',
			category: 'document',
			message: 'PDF không có trang nào',
		});
	}

	let firstWidth = 0;
	let firstHeight = 0;

	for (const [i, page] of pdfPages.entries()) {
		const pageNum = i + 1;
		const node = page.node;

		const mediaBox = boxAt(lib, node, 'MediaBox') ?? {
			x: 0,
			y: 0,
			width: page.getWidth(),
			height: page.getHeight(),
		};
		const trimBox = boxAt(lib, node, 'TrimBox');
		const bleedBox = boxAt(lib, node, 'BleedBox');
		const cropBox = boxAt(lib, node, 'CropBox');

		pages.push({
			number: pageNum,
			width: mediaBox.width,
			height: mediaBox.height,
			mediaBox,
			trimBox,
			bleedBox,
			cropBox,
		});

		if (!bleedBox) {
			issues.push({
				severity: 'warning',
				category: 'geometry',
				message: 'Chưa thiết lập BleedBox',
				page: pageNum,
				details: 'Không có vùng tràn lề, nội dung có thể bị cắt ở mép trang. Hầu hết máy in yêu cầu vùng tràn lề tối thiểu 3 mm.',
			});
		} else if (trimBox) {
			const minBleed = Math.min(
				trimBox.x - bleedBox.x,
				trimBox.y - bleedBox.y,
				bleedBox.x +
					bleedBox.width -
					(trimBox.x + trimBox.width),
				bleedBox.y +
					bleedBox.height -
					(trimBox.y + trimBox.height),
			);
			if (minBleed < MIN_BLEED_PT) {
				issues.push({
					severity: 'warning',
					category: 'geometry',
					message: `Lề tràn chỉ ${ptsToMm(minBleed).toFixed(1)} mm (khuyến nghị tối thiểu 3 mm)`,
					page: pageNum,
					details: `Lề tràn nhỏ nhất: ${minBleed.toFixed(1)} pt (${ptsToMm(minBleed).toFixed(1)} mm). Máy in thường yêu cầu tối thiểu 3 mm.`,
				});
			}
		}

		if (!trimBox) {
			issues.push({
				severity: 'info',
				category: 'geometry',
				message: 'Chưa thiết lập TrimBox',
				page: pageNum,
				details: 'TrimBox xác định kích thước trang sau khi xén. Nếu không có, MediaBox sẽ được dùng làm kích thước xén.',
			});
		}

		if (i === 0) {
			firstWidth = mediaBox.width;
			firstHeight = mediaBox.height;
		} else if (
			Math.abs(mediaBox.width - firstWidth) > 1 ||
			Math.abs(mediaBox.height - firstHeight) > 1
		) {
			issues.push({
				severity: 'warning',
				category: 'geometry',
				message: 'Kích thước trang khác trang 1',
				page: pageNum,
				details: `Trang ${pageNum}: ${mediaBox.width.toFixed(0)} x ${mediaBox.height.toFixed(0)} pt; trang 1: ${firstWidth.toFixed(0)} x ${firstHeight.toFixed(0)} pt`,
			});
		}

		const resources = dictAt(lib, node, 'Resources', context);
		if (!resources) continue;

		const fontsDict = dictAt(lib, resources, 'Font', context);
		for (const [, fontValue] of fontsDict?.entries() ?? []) {
			const fontDict = asDict(lib, fontValue, context);
			if (!fontDict) continue;

			const baseFont = fontDict.get(
				lib.PDFName.of('BaseFont'),
			);
			let fontName =
				baseFont instanceof lib.PDFName ||
				baseFont instanceof lib.PDFHexString ||
				baseFont instanceof lib.PDFString
					? baseFont.decodeText()
					: 'Không xác định';
			// strip subset tag prefix
			fontName = fontName.replace(/^[A-Z]{6}\+/, '');

			const subtype = fontDict.get(lib.PDFName.of('Subtype'));
			const fontType =
				subtype instanceof lib.PDFName
					? subtype.decodeText()
					: undefined;

			let embedded = false;
			let fontData: {
				data: Uint8Array;
				extension: string;
			} | null = null;

			const descriptor = dictAt(
				lib,
				fontDict,
				'FontDescriptor',
				context,
			);
			if (descriptor && hasFontFile(lib, descriptor)) {
				embedded = true;
				fontData = extractFontData(
					lib,
					descriptor,
					context,
				);
			}

			// base-14 ship with viewers
			if (!embedded && STANDARD_14_FONTS.has(fontName))
				embedded = true;

			// embedded in descendant cidfont
			if (!embedded && fontType === 'Type0') {
				const descendants = fontDict.get(
					lib.PDFName.of('DescendantFonts'),
				);
				if (descendants instanceof lib.PDFArray) {
					for (
						let d = 0;
						d < descendants.size();
						d++
					) {
						const cidFont = asDict(
							lib,
							descendants.get(d),
							context,
						);
						const cidDescriptor =
							cidFont &&
							dictAt(
								lib,
								cidFont,
								'FontDescriptor',
								context,
							);
						if (
							cidDescriptor &&
							hasFontFile(
								lib,
								cidDescriptor,
							)
						) {
							embedded = true;
							fontData ??=
								extractFontData(
									lib,
									cidDescriptor,
									context,
								);
						}
					}
				}
			}

			const key = `${fontName}:${fontType ?? ''}`;
			if (!fontsMap.has(key)) {
				fontsMap.set(key, {
					name: fontName,
					embedded,
					type: fontType,
					data: fontData?.data,
					extension: fontData?.extension,
				});
			}
		}

		const group = dictAt(lib, node, 'Group', context);
		const groupType = group?.get(lib.PDFName.of('S'));
		if (
			groupType instanceof lib.PDFName &&
			groupType.decodeText() === 'Transparency'
		) {
			issues.push(
				preTransparency
					? {
							severity: 'error',
							category: 'transparency',
							message: 'PDF phiên bản cũ hơn 1.4 có sử dụng độ trong suốt',
							page: pageNum,
							details: 'PDF trước phiên bản 1.4 không hỗ trợ độ trong suốt, có thể gây lỗi hiển thị.',
						}
					: {
							severity: 'info',
							category: 'transparency',
							message: 'Trang sử dụng nhóm trong suốt',
							page: pageNum,
							details: 'Trang này có nhóm trong suốt. Hãy đảm bảo máy in/RIP hỗ trợ độ trong suốt hoặc làm phẳng trước khi in.',
						},
			);
		}

		const extGState = dictAt(lib, resources, 'ExtGState', context);
		let hasTransparency = false;
		for (const [, gsValue] of extGState?.entries() ?? []) {
			const gsDict = asDict(lib, gsValue, context);
			if (!gsDict) continue;

			for (const key of ['ca', 'CA']) {
				const alpha = gsDict.get(lib.PDFName.of(key));
				if (
					alpha instanceof lib.PDFNumber &&
					alpha.asNumber() < 1
				) {
					hasTransparency = true;
				}
			}

			const smask = gsDict.get(lib.PDFName.of('SMask'));
			if (
				smask &&
				!(
					smask instanceof lib.PDFName &&
					smask.decodeText() === 'None'
				)
			) {
				hasTransparency = true;
			}
		}

		if (hasTransparency) {
			issues.push(
				preTransparency
					? {
							severity: 'error',
							category: 'transparency',
							message: 'PDF phiên bản cũ hơn 1.4 có hiệu ứng trong suốt',
							page: pageNum,
							details: 'Độ mờ hoặc mặt nạ mềm yêu cầu PDF 1.4 trở lên và có thể không hiển thị chính xác.',
						}
					: {
							severity: 'info',
							category: 'transparency',
							message: 'Trang dùng hiệu ứng trong suốt (độ mờ hoặc mặt nạ mềm)',
							page: pageNum,
							details: 'Phát hiện các phần tử giảm độ mờ hoặc dùng mặt nạ mềm. Cân nhắc làm phẳng độ trong suốt cho RIP đời cũ.',
						},
			);
		}
	}

	const fonts = Array.from(fontsMap.values());
	for (const font of fonts) {
		if (!font.embedded) {
			issues.push({
				severity: 'error',
				category: 'fonts',
				message: `Phông chữ "${font.name}" chưa được nhúng`,
				details: 'Phông chữ chưa nhúng có thể hiển thị sai hoặc bị thiếu khi in. Hãy nhúng tất cả phông chữ trước khi gửi in.',
			});
		}
		if (font.type === 'Type3') {
			issues.push({
				severity: 'warning',
				category: 'fonts',
				message: `Phông chữ "${font.name}" thuộc loại Type 3`,
				details: 'Phông chữ Type 3 dựa trên bitmap và có thể không co giãn tốt. Cân nhắc thay bằng phông chữ dạng nét.',
			});
		}
	}

	if (preTransparency) {
		issues.push({
			severity: 'warning',
			category: 'document',
			message: `PDF phiên bản ${pdfVersion} thấp hơn 1.4`,
			details: 'Khuyến nghị dùng PDF 1.4 trở lên cho quy trình in hiện đại. Phiên bản cũ thiếu hỗ trợ độ trong suốt và một số tính năng khác.',
		});
	}

	for (const pageInfo of pages) {
		const orientation =
			pageInfo.width > pageInfo.height
				? 'Landscape'
				: 'Portrait';
		issues.push({
			severity: 'info',
			category: 'geometry',
			message: `Hướng ${orientation === 'Landscape' ? 'ngang' : 'dọc'}`,
			page: pageInfo.number,
			details: `${pageInfo.width.toFixed(0)} x ${pageInfo.height.toFixed(0)}pt (${ptsToMm(pageInfo.width).toFixed(0)} x ${ptsToMm(pageInfo.height).toFixed(0)}mm)`,
		});
	}

	const mixedOrientation =
		new Set(pages.map((p) => p.width > p.height)).size > 1;
	if (mixedOrientation) {
		issues.push({
			severity: 'warning',
			category: 'geometry',
			message: 'Phát hiện trang có hướng khác nhau',
			details: 'Một số trang dọc, một số trang ngang. Điều này có thể gây lỗi khi dàn trang và đóng gáy.',
		});
	}

	return {
		fileName,
		fileSize,
		pdfVersion,
		pageCount,
		encrypted,
		pages,
		fonts,
		issues,
	};
}

export function colourIssues(spaces: string[], page: number): PreflightIssue[] {
	const issues: PreflightIssue[] = [];
	const hasRGB = spaces.some((cs) => cs.includes('RGB') || cs === 'rgb');
	const hasCMYK = spaces.some(
		(cs) => cs.includes('CMYK') || cs === 'cmyk',
	);
	const hasGray = spaces.some(
		(cs) => cs.includes('Gray') || cs === 'gray',
	);
	const hasSpot = spaces.some(
		(cs) =>
			cs.includes('Separation') ||
			cs.includes('DeviceN') ||
			cs === 'spot',
	);

	if (hasRGB) {
		issues.push({
			severity: 'warning',
			category: 'colour',
			message: 'Phát hiện không gian màu RGB',
			page,
			details: 'Màu RGB có thể thay đổi khi chuyển sang CMYK để in. Cân nhắc chuyển sang CMYK trước khi gửi đến nhà in.',
		});
	}

	if (hasGray) {
		issues.push({
			severity: 'info',
			category: 'colour',
			message: 'Phát hiện không gian màu thang xám',
			page,
			details: 'Đã tìm thấy nội dung thang xám. Thường có thể in bình thường, nhưng hãy kiểm tra yêu cầu màu sắc.',
		});
	}

	if (hasSpot) {
		issues.push({
			severity: 'info',
			category: 'colour',
			message: 'Phát hiện màu pha hoặc không gian màu DeviceN',
			page,
			details: 'Đã tìm thấy màu pha. Hãy xác nhận máy in hỗ trợ loại mực này hoặc chuyển sang màu quy trình CMYK.',
		});
	}

	const activeSpaces = [
		hasRGB && 'RGB',
		hasCMYK && 'CMYK',
		hasGray && 'Grey',
		hasSpot && 'Spot',
	].filter((name): name is string => typeof name === 'string');
	if (activeSpaces.length > 1) {
		issues.push({
			severity: 'warning',
			category: 'colour',
			message: `Nhiều không gian màu (${activeSpaces.join(', ')})`,
			page,
			details: 'Trang này dùng nhiều không gian màu, có thể khiến màu in không đồng nhất. Cân nhắc chuyển về một không gian màu.',
		});
	}
	return issues;
}

type Matrix = [number, number, number, number, number, number];

const IDENTITY: Matrix = [1, 0, 0, 1, 0, 0];

function multiply(m: Matrix, n: ArrayLike<number>): Matrix {
	const [a = 1, b = 0, c = 0, d = 1, e = 0, f = 0] = Array.from(n);
	return [
		m[0] * a + m[2] * b,
		m[1] * a + m[3] * b,
		m[0] * c + m[2] * d,
		m[1] * c + m[3] * d,
		m[0] * e + m[2] * f + m[4],
		m[1] * e + m[3] * f + m[5],
	];
}

function unitSquareBounds(m: Matrix): PageBox {
	const xs = [m[4], m[0] + m[4], m[2] + m[4], m[0] + m[2] + m[4]];
	const ys = [m[5], m[1] + m[5], m[3] + m[5], m[1] + m[3] + m[5]];
	const x = Math.min(...xs);
	const y = Math.min(...ys);
	return {
		x,
		y,
		width: Math.max(...xs) - x,
		height: Math.max(...ys) - y,
	};
}

export type PlacementOps = Record<
	| 'save'
	| 'restore'
	| 'transform'
	| 'paintFormXObjectBegin'
	| 'paintFormXObjectEnd'
	| 'beginAnnotation'
	| 'endAnnotation'
	| 'paintImageXObject'
	| 'paintImageXObjectRepeat',
	number
>;

/** user-space bounds of every placement of each named image in a pdf.js operator list */
export function imagePlacements(
	fnArray: readonly number[],
	argsArray: readonly unknown[][],
	ops: PlacementOps,
): Map<string, PageBox[]> {
	const out = new Map<string, PageBox[]>();
	const stack: Matrix[] = [];
	let ctm = IDENTITY;
	const place = (name: unknown, m: Matrix) => {
		if (typeof name !== 'string') return;
		out.set(name, [...(out.get(name) ?? []), unitSquareBounds(m)]);
	};
	for (const [i, fn] of fnArray.entries()) {
		const args = argsArray[i] ?? [];
		switch (fn) {
			case ops.save:
				stack.push(ctm);
				break;
			case ops.restore:
			case ops.paintFormXObjectEnd:
			case ops.endAnnotation:
				ctm = stack.pop() ?? IDENTITY;
				break;
			case ops.transform:
				ctm = multiply(ctm, args as number[]);
				break;
			case ops.paintFormXObjectBegin:
				stack.push(ctm);
				if (args[0])
					ctm = multiply(
						ctm,
						args[0] as number[],
					);
				break;
			// resets to page space
			case ops.beginAnnotation:
				stack.push(ctm);
				ctm = multiply(
					multiply(IDENTITY, args[2] as number[]),
					args[3] as number[],
				);
				break;
			case ops.paintImageXObject:
				place(args[0], ctm);
				break;
			case ops.paintImageXObjectRepeat: {
				const [name, sx, sy, at] = args as [
					unknown,
					number,
					number,
					ArrayLike<number>,
				];
				for (let p = 0; p + 1 < at.length; p += 2)
					place(
						name,
						multiply(ctm, [
							sx,
							0,
							0,
							sy,
							at[p]!,
							at[p + 1]!,
						]),
					);
				break;
			}
		}
	}
	return out;
}

// pdf.js images may hang
function imageSize(
	objs: {
		get(objId: string, callback?: (obj: unknown) => void): unknown;
	},
	name: string,
): Promise<{ width: number; height: number } | null> {
	return new Promise((resolve) => {
		let settled = false;
		const finish = (
			value: { width: number; height: number } | null,
		) => {
			if (settled) return;
			settled = true;
			clearTimeout(timer);
			resolve(value);
		};
		const timer = setTimeout(
			() => finish(null),
			IMAGE_OBJECT_TIMEOUT_MS,
		);
		try {
			objs.get(name, (obj: unknown) => {
				const size =
					obj &&
					typeof obj === 'object' &&
					'width' in obj &&
					'height' in obj
						? (obj as {
								width: number;
								height: number;
							})
						: null;
				finish(size);
			});
		} catch {
			finish(null);
		}
	});
}

export async function analyseWithPdfJs(
	buffer: ArrayBuffer,
	isStale = () => false,
): Promise<{ pdfDoc: PDFDocumentProxy; issues: PreflightIssue[] }> {
	const pdfjsLib = await getPdfJs();
	const OPS = pdfjsLib.OPS;
	const issues: PreflightIssue[] = [];

	const pdfDoc = await loadPdfDocument(buffer.slice(0));

	for (let i = 1; i <= pdfDoc.numPages && !isStale(); i++) {
		const page = await pdfDoc.getPage(i);
		const opList = await page.getOperatorList();
		const argsArray = opList.argsArray as unknown[][];

		let imageCount = 0;
		const imageNames = new Set<string>();
		const colourSpaces = new Set<string>();

		for (const [j, fn] of opList.fnArray.entries()) {
			const first = argsArray[j]?.[0];

			if (
				fn === OPS.paintImageXObject ||
				fn === OPS.paintXObject ||
				fn === OPS.paintImageXObjectRepeat
			) {
				imageCount++;
			}

			if (
				(fn === OPS.paintImageXObject ||
					fn === OPS.paintXObject) &&
				typeof first === 'string'
			) {
				imageNames.add(first);
			}

			if (
				(fn === OPS.setFillColorSpace ||
					fn === OPS.setStrokeColorSpace) &&
				first
			) {
				colourSpaces.add(colourSpaceName(first));
			}
		}

		issues.push(...colourIssues([...colourSpaces], i));

		const viewport = page.getViewport({ scale: 1 });
		const placements = imagePlacements(
			opList.fnArray,
			argsArray,
			OPS,
		);
		const rectsOf = (boxes: PageBox[]) =>
			boxes.map((b) => {
				const [x1, y1, x2, y2] =
					viewport.convertToViewportRectangle([
						b.x,
						b.y,
						b.x + b.width,
						b.y + b.height,
					]) as [number, number, number, number];
				return {
					x: Math.min(x1, x2),
					y: Math.min(y1, y2),
					width: Math.abs(x2 - x1),
					height: Math.abs(y2 - y1),
				};
			});

		if (imageCount > 0) {
			issues.push({
				severity: 'info',
				category: 'images',
				message: `Phát hiện ${imageCount} ảnh`,
				page: i,
				details: 'Để in, nên dùng ảnh có độ phân giải tối thiểu 300 DPI. Ảnh độ phân giải thấp có thể bị vỡ hạt.',
				rects: rectsOf([...placements.values()].flat()),
			});
		}

		// dpi assumes full page
		const pageWidthInches = viewport.width / 72;
		const pageHeightInches = viewport.height / 72;

		for (const imgName of imageNames) {
			const img = await imageSize(page.objs, imgName);
			if (!img || img.width <= 0 || img.height <= 0) continue;

			const effectiveDpi = Math.min(
				img.width / pageWidthInches,
				img.height / pageHeightInches,
			);
			const rounded = Math.round(effectiveDpi);
			const rects = rectsOf(placements.get(imgName) ?? []);

			if (effectiveDpi < 72) {
				issues.push({
					severity: 'error',
					category: 'images',
					message: `Ảnh có độ phân giải rất thấp (~${rounded} DPI khi phủ kín trang)`,
					page: i,
					details: `Ảnh "${imgName}" có kích thước ${img.width}x${img.height}px (~${rounded} DPI nếu phủ kín trang), có thể bị vỡ hạt khi in.`,
					rects,
				});
			} else if (effectiveDpi < 150) {
				issues.push({
					severity: 'warning',
					category: 'images',
					message: `Ảnh có độ phân giải thấp (~${rounded} DPI khi phủ kín trang)`,
					page: i,
					details: `Ảnh "${imgName}" có kích thước ${img.width}x${img.height}px (~${rounded} DPI nếu phủ kín trang). Để có chất lượng tốt, hãy dùng ảnh từ 300 DPI.`,
					rects,
				});
			}
		}

		page.cleanup();
	}

	return { pdfDoc, issues };
}

// caller destroys pdfDoc
export async function runPreflight(
	buffer: ArrayBuffer,
	fileName: string,
	fileSize: number,
	isStale = () => false,
): Promise<{ report: PreflightReport; pdfDoc: PDFDocumentProxy | null }> {
	const report = await analyseWithPdfLib(buffer, fileName, fileSize);
	if (isStale()) return { report, pdfDoc: null };
	try {
		const { pdfDoc, issues } = await analyseWithPdfJs(
			buffer,
			isStale,
		);
		report.issues.push(...issues);
		return { report, pdfDoc };
	} catch (pdfJsError) {
		console.warn('pdf.js analysis failed:', pdfJsError);
		report.issues.push({
			severity: 'warning',
			category: 'document',
			message: 'Không thể hiển thị bản xem trước các trang',
			details: 'Không thể tải bản xem trước trang và phân tích ảnh. Vẫn có thể phân tích cấu trúc tài liệu.',
		});
		return { report, pdfDoc: null };
	}
}

export function badges(
	issues: PreflightIssue[],
): { severity: Severity | 'pass'; label: string }[] {
	if (issues.length === 0)
		return [{ severity: 'pass', label: 'Tất cả kiểm tra đều đạt' }];
	return (['error', 'warning', 'info'] as const)
		.map((severity) => ({
			severity,
			count: issues.filter((i) => i.severity === severity)
				.length,
		}))
		.filter(({ count }) => count > 0)
		.map(({ severity, count }) => ({
			severity,
			label:
				severity === 'info'
					? `${count} thông tin`
					: `${count} ${severity === 'error' ? 'lỗi' : 'cảnh báo'}`,
		}));
}

export function groupByPage<T extends { page?: number }>(
	issues: T[],
	pageCount: number,
): { page: number; issues: T[] }[] {
	return Array.from({ length: pageCount }, (_, i) => ({
		page: i + 1,
		issues: issues.filter((issue) => issue.page === i + 1),
	})).filter((entry) => entry.issues.length > 0);
}
