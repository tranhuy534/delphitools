import { formatBytes } from 'hack-vn/lib/image-compress';
import { aspect } from 'hack-vn/components/tools/placeholder-genny/placeholder';
import type { SourceSpace } from 'hack-vn/components/tools/image-atlas/icc';

export interface Row {
	label: string;
	value: string;
	level?: number;
}

export interface Section {
	title: string;
	rows: Row[];
}

export type ExifData = Record<string, unknown>;
export type Dimensions = { w: number; h: number };
export type GpsPoint = {
	lat: number;
	lon: number;
	alt?: number;
	altRef?: number;
};

const DASH = '—';

// excluded from buildsections
const HERO_CAMERA_KEYS = new Set([
	'make',
	'model',
	'lensmake',
	'lensmodel',
	'lens',
	'lensspecification',
	'software',
]);

// excluded from buildsections
const HERO_FILE_KEYS = new Set(['format', 'imageformat']);

const MAX_CELL_CHARS = 180;
const MAX_REPORT_VALUE_CHARS = 500;

function asString(value: unknown): string | undefined {
	return typeof value === 'string' ? value : undefined;
}

export function formatValue(value: unknown): string {
	if (value == null) return '';
	if (value instanceof Date) {
		return value.toLocaleString();
	}
	if (Array.isArray(value)) {
		return value.map(formatValue).join(', ');
	}
	if (typeof value === 'object') {
		try {
			const obj = value as Record<string, unknown>;
			if (
				obj.value !== undefined &&
				typeof obj.value === 'string'
			)
				return String(obj.value);
			return JSON.stringify(value);
		} catch {
			return Object.prototype.toString.call(value);
		}
	}
	if (typeof value === 'number') {
		return Number.isInteger(value)
			? String(value)
			: String(Math.round(value * 1e6) / 1e6);
	}
	// eslint-disable-next-line @typescript-eslint/no-base-to-string
	return String(value);
}

export function gpsFromExif(data: ExifData): GpsPoint | null {
	const lat = (data.latitude ?? data.GPSLatitude ?? data.gpsLatitude) as
		number | undefined;
	const lon = (data.longitude ??
		data.GPSLongitude ??
		data.gpsLongitude) as number | undefined;
	const alt = (data.GPSAltitude ?? data.gpsAltitude) as
		number | undefined;
	// altref 1: below sea-level
	const altRef = (data.GPSAltitudeRef ?? data.gpsAltitudeRef) as
		number | undefined;
	if (
		typeof lat === 'number' &&
		typeof lon === 'number' &&
		Number.isFinite(lat) &&
		Number.isFinite(lon)
	) {
		const resolvedAlt =
			typeof alt === 'number'
				? altRef === 1
					? -Math.abs(alt)
					: Math.abs(alt)
				: undefined;
		return { lat, lon, alt: resolvedAlt, altRef };
	}
	return null;
}

const LABEL_ACRONYMS: Record<string, string> = {
	Iso: 'ISO',
	Gps: 'GPS',
	Exif: 'Exif',
	Xmp: 'XMP',
	Iptc: 'IPTC',
	'F Number': 'F-Number',
	'Y Cb Cr': 'YCbCr',
};

const LABEL_OVERRIDES: Record<string, string> = {
	Name: 'Tên tệp',
	Size: 'Dung lượng tệp',
	Type: 'Loại MIME',
	Make: 'Hãng sản xuất',
	Model: 'Mẫu máy',
	'Lens Make': 'Hãng ống kính',
	'Lens Model': 'Mẫu ống kính',
	Lens: 'Ống kính',
	'Lens Specification': 'Thông số ống kính',
	Software: 'Phần mềm',
	Artist: 'Nghệ sĩ',
	Copyright: 'Bản quyền',
	'Owner Name': 'Tên chủ sở hữu',
	'Host Computer': 'Máy tính chủ',
	'Date Time Original': 'Ngày chụp',
	'Date Time Digitized': 'Ngày số hóa',
	'Create Date': 'Ngày tạo',
	'Modify Date': 'Ngày sửa đổi',
	'Date Created': 'Ngày tạo',
	'Focal Length In35mm Format': 'Tương đương 35 mm',
	'Focal Length In 35mm Format': 'Tương đương 35 mm',
	'Exposure Time': 'Thời gian phơi sáng',
	'F Number': 'Khẩu độ',
	'Exposure Program': 'Chế độ phơi sáng',
	'Shutter Speed Value': 'Tốc độ màn trập',
	'Aperture Value': 'Giá trị khẩu độ',
	'Exposure Compensation': 'Bù phơi sáng',
	'Focal Length': 'Tiêu cự',
	'White Balance': 'Cân bằng trắng',
	'Metering Mode': 'Chế độ đo sáng',
	'Light Source': 'Nguồn sáng',
	'Scene Capture Type': 'Chế độ chụp cảnh',
	'Digital Zoom Ratio': 'Tỷ lệ thu phóng kỹ thuật số',
	'Image Width': 'Chiều rộng ảnh',
	'Image Height': 'Chiều cao ảnh',
	Orientation: 'Hướng ảnh',
	'X Resolution': 'Độ phân giải X',
	'Y Resolution': 'Độ phân giải Y',
	Resolution: 'Độ phân giải',
	'Resolution Unit': 'Đơn vị độ phân giải',
	'Bits Per Sample': 'Số bit mỗi mẫu',
	Compression: 'Nén',
	'Photometric Interpretation': 'Diễn giải quang trắc',
	'Color Space': 'Không gian màu',
	'GPS Latitude': 'Vĩ độ GPS',
	'GPS Longitude': 'Kinh độ GPS',
	'GPS Altitude': 'Độ cao GPS',
	'GPS Latitude Ref': 'Tham chiếu vĩ độ GPS',
	'GPS Longitude Ref': 'Tham chiếu kinh độ GPS',
	'GPS Altitude Ref': 'Tham chiếu độ cao GPS',
	Title: 'Tiêu đề',
	Description: 'Mô tả',
	Creator: 'Người tạo',
	Rights: 'Quyền sử dụng',
	Subject: 'Chủ đề',
	Keywords: 'Từ khóa',
	City: 'Thành phố',
	Country: 'Quốc gia',
	Caption: 'Chú thích',
	Rating: 'Đánh giá',
	Label: 'Nhãn',
};

export function prettyLabel(key: string): string {
	// exifr keys are camelcase
	let s = key.replace(/_/g, ' ').trim();
	s = s.replace(/([a-z0-9])([A-Z])/g, '$1 $2');
	s = s.replace(/([A-Z])([A-Z][a-z])/g, '$1 $2');
	s = s
		.split(/\s+/)
		.map(
			(w) =>
				w.charAt(0).toUpperCase() +
				w.slice(1).toLowerCase(),
		)
		.join(' ');

	for (const [word, acronym] of Object.entries(LABEL_ACRONYMS)) {
		s = s.replace(new RegExp(`\\b${word}\\b`, 'g'), acronym);
	}

	return LABEL_OVERRIDES[s] ?? s;
}

const ENUM_LABELS: Record<string, Record<string, string>> = {
	colorspace: { '1': 'sRGB', '65535': 'Chưa hiệu chuẩn' },
	ycbcrpositioning: { '1': 'Căn giữa', '2': 'Đồng vị trí' },
	contrast: { '0': 'Bình thường', '1': 'Mềm', '2': 'Cứng' },
	saturation: { '0': 'Bình thường', '1': 'Thấp', '2': 'Cao' },
	sharpness: { '0': 'Bình thường', '1': 'Mềm', '2': 'Cứng' },
	customrendered: { '0': 'Bình thường', '1': 'Tùy chỉnh' },
	exposuremode: { '0': 'Tự động', '1': 'Thủ công', '2': 'Chụp bù sáng tự động' },
	whitebalance: { '0': 'Tự động', '1': 'Thủ công' },
	scenecapturetype: {
		'0': 'Tiêu chuẩn',
		'1': 'Phong cảnh',
		'2': 'Chân dung',
		'3': 'Cảnh đêm',
	},
	gaincontrol: { '0': 'Không', '1': 'Tăng khuếch đại nhẹ', '2': 'Tăng khuếch đại mạnh' },
	sensingmethod: {
		'1': 'Chưa xác định',
		'2': 'Vùng màu một chip',
		'3': 'Vùng màu hai chip',
	},
	filesource: { '3': 'Máy ảnh kỹ thuật số' },
	scenetype: { '1': 'Chụp trực tiếp' },
	subjectdistancerange: {
		'0': 'Không rõ',
		'1': 'Chụp cận cảnh',
		'2': 'Gần',
		'3': 'Xa',
	},
	exposureprogram: {
		'0': 'Chưa xác định',
		'1': 'Thủ công',
		'2': 'Chương trình thông thường',
		'3': 'Ưu tiên khẩu độ',
		'4': 'Ưu tiên màn trập',
		'5': 'Chương trình sáng tạo',
		'6': 'Chương trình hành động',
		'7': 'Chế độ chân dung',
		'8': 'Chế độ phong cảnh',
	},
	meteringmode: {
		'0': 'Không rõ',
		'1': 'Trung bình',
		'2': 'Trung bình có trọng tâm',
		'3': 'Điểm',
		'4': 'Đa điểm',
		'5': 'Đa vùng',
		'6': 'Từng phần',
		'255': 'Khác',
	},
	lightsource: {
		'0': 'Không rõ',
		'1': 'Ánh sáng ban ngày',
		'2': 'Đèn huỳnh quang',
		'3': 'Đèn tungsten (sợi đốt)',
		'4': 'Đèn flash',
		'9': 'Trời quang',
		'10': 'Trời nhiều mây',
		'11': 'Bóng râm',
		'12': 'Đèn huỳnh quang ánh sáng ban ngày',
		'13': 'Đèn huỳnh quang trắng ban ngày',
		'14': 'Đèn huỳnh quang trắng lạnh',
		'15': 'Đèn huỳnh quang trắng',
		'16': 'Đèn huỳnh quang trắng ấm',
		'17': 'Ánh sáng tiêu chuẩn A',
		'18': 'Ánh sáng tiêu chuẩn B',
		'19': 'Ánh sáng tiêu chuẩn C',
		'20': 'D55',
		'21': 'D65',
		'22': 'D75',
		'23': 'D50',
		'24': 'Đèn tungsten studio ISO',
		'255': 'Khác',
	},
	resolutionunit: { '2': 'Inch', '3': 'cm' },
	gpsmeasuremode: { '2': 'Đo 2D', '3': 'Đo 3D' },
};

// noise: blobs and plumbing
const IGNORED_KEYS = new Set([
	// exifr file path key
	'directory',
	'hdrplusmakernote',
	'makernote',
	'makernotes',
	'usercomment',
	'thumbnail',
	'thumbnailimage',
	'previewimage',
	'embeddedimage',
	// mpf: multi-picture format
	'mpf',
	// sensor calibration blobs
	'cfapattern',
	'cfaplane',
	'cfalayout',
	'oecf',
	'spatialfrequencyresponse',
	'devicesettingdescription',
	'imageboundary',
	'printim',
	'printimversion',
	'interopoffset',
	'interopversion',
	// tiff offsets: huge arrays
	'stripoffsets',
	'stripbytecounts',
	'tileoffsets',
	'tilebytecounts',
	'rowsperstrip',
	'whitepoint',
	'primarychromaticities',
	'ycbcrcoefficients',
	'referenceblackwhite',
	'subjectarea',
	'subjectlocation',
	// byte arrays, not strings
	'exifversion',
	'flashpixversion',
	// opaque component ordering array
	'componentsconfiguration',
	'gpsversionid',
	'gpsprocessingmethod',
	'gpsareainformation',
	// xp tags: kilobytes padding
	'xptitle',
	'xpcomment',
	'xpauthor',
	'xpkeywords',
	'xpsubject',
	'documentid',
	'instanceid',
	'originaldocumentid',
	'renditionclass',
	'preservedfilename',
	// camera raw xmp structs
	'look',
	'pointcolors',
	'masks',
	'retouchinfo',
	'applicationnotes',
	'padding',
	'offsetschema',
	'relatedsoundfile',
]);

// exif infinity sentinel, rounded
const EXIF_INFINITY_THRESHOLD = 4294967245;

const NUMERIC_VALUE_FORMATTERS: Record<
	string,
	(raw: number, base: string) => string
> = {
	subjectdistance: (raw, base) =>
		raw >= EXIF_INFINITY_THRESHOLD ? 'Vô cực' : `${base} m`,
	exposuretime: (raw, base) => {
		if (raw <= 0 || raw >= 1) return base;
		const denom = Math.round(1 / raw);
		return denom > 0 ? `${base} (1/${denom}s)` : base;
	},
	exposurecompensation: (_raw, base) => `${base} EV`,
	fnumber: (_raw, base) => (base.startsWith('f/') ? base : `f/${base}`),
	focallength: (_raw, base) => `${base} mm`,
	focallengthin35mmformat: (_raw, base) => `${base} mm`,
	digitalzoomratio: (raw, base) => {
		if (!Number.isFinite(raw)) return DASH;
		return raw === 0 ? 'Không thu phóng' : `${base}×`;
	},
};

export function prettyValue(key: string, raw: unknown): string {
	const base = formatValue(raw);
	const k = key.toLowerCase();

	const enumMap = ENUM_LABELS[k];
	if (enumMap) {
		const mapped = enumMap[String(raw)];
		if (mapped) return mapped;
	}

	if (typeof raw === 'number') {
		// digitalzoomratio guards non-finite itself
		if (!Number.isFinite(raw) && k !== 'digitalzoomratio')
			return DASH;
		const formatter = NUMERIC_VALUE_FORMATTERS[k];
		if (formatter) return formatter(raw, base);
	}

	if (k === 'iso' || k === 'isospeedratings') {
		if (typeof raw === 'number' || Array.isArray(raw))
			return `ISO ${base}`;
	}

	return base;
}

function sectionForKey(key: string): string {
	const k = key.toLowerCase();
	if (
		k.startsWith('gps') ||
		k === 'latitude' ||
		k === 'longitude' ||
		k === 'gpsaltitude'
	)
		return 'Location';
	if (
		/(make|model|lens|bodyserial|lensserial|camera|software|artist|hostcomputer|copyright|owner)/.test(
			k,
		)
	)
		return 'Camera';
	if (
		/(fnumber|exposure|iso|shutter|focal|flash|whitebalance|metering|brightness|lightsource|aperture)/.test(
			k,
		)
	)
		return 'Capture';
	if (
		/(datetime|createdate|modifydate|gpsdate|offsettime|subsec)/.test(
			k,
		)
	)
		return 'Dates';
	if (
		k.startsWith('xmp') ||
		k.includes('xmlns') ||
		k.startsWith('dc:') ||
		k.startsWith('xmp:')
	)
		return 'XMP';
	if (
		k.startsWith('iptc') ||
		k === 'caption' ||
		k === 'keywords' ||
		k === 'city' ||
		k === 'country'
	)
		return 'IPTC';
	if (
		/(imagewidth|imageheight|imagesize|orientation|resolution|colordata|bitspersample|photometric|compress)/.test(
			k,
		)
	)
		return 'Image';
	return 'Other';
}

function filteredExifEntries(exif: ExifData): [string, unknown][] {
	return Object.entries(exif)
		.filter(([key, raw]) => {
			if (key === 'errors') return false;
			const lk = key.toLowerCase();
			if (IGNORED_KEYS.has(lk)) return false;
			if (lk.includes('makernote') || lk.includes('hdrplus'))
				return false;
			if (lk.includes('serial')) return false;
			// xmp edit-history subtrees
			if (
				lk.includes('history') ||
				lk.includes('derivedfrom') ||
				lk.includes('manifest') ||
				lk.includes('ingredient') ||
				lk.includes('pantry')
			)
				return false;
			if (raw instanceof Uint8Array) return false;
			if (raw instanceof ArrayBuffer) return false;
			if (HERO_CAMERA_KEYS.has(lk)) return false;
			if (HERO_FILE_KEYS.has(lk)) return false;
			return true;
		})
		.sort(([a], [b]) => a.localeCompare(b));
}

const SECTION_ORDER = [
	'Camera',
	'Capture',
	'Image',
	'Location',
	'Dates',
	'XMP',
	'IPTC',
	'Other',
];

export function buildSections(exif: ExifData | null): Section[] {
	if (!exif) return [];
	const buckets = new Map<string, Row[]>();
	for (const [key, raw] of filteredExifEntries(exif)) {
		let value = prettyValue(key, raw);
		if (!value) continue;
		if (value.length > MAX_CELL_CHARS) {
			const preview = value.slice(0, MAX_CELL_CHARS);
			value = `${preview} … (+${value.length - MAX_CELL_CHARS} chars)`;
		}
		const section = sectionForKey(key);
		if (!buckets.has(section)) buckets.set(section, []);
		buckets.get(section)!.push({ label: prettyLabel(key), value });
	}
	return SECTION_ORDER.flatMap((title) => {
		const rows = buckets.get(title);
		return rows?.length ? [{ title, rows }] : [];
	});
}

export interface FileFacts {
	name: string;
	size: number;
	type: string;
	dims: Dimensions | null;
	exif: ExifData | null;
}

/** File, the camera hero rows, then the EXIF sections; the leftover camera rows join the hero. */
export function atlasSections(facts: FileFacts): Section[] {
	const { exif, dims } = facts;
	const file: Row[] = [
		{ label: prettyLabel('Name'), value: facts.name },
		{ label: prettyLabel('Size'), value: formatBytes(facts.size) },
		{ label: prettyLabel('Type'), value: facts.type || DASH },
	];
	if (dims)
		file.push({
			label: prettyLabel('Dimensions'),
			value: `${dims.w} × ${dims.h}`,
		});
	const format = exif?.['Format'] ?? exif?.['ImageFormat'];
	if (format)
		file.push({
			label: prettyLabel('Format'),
			value: formatValue(format),
		});
	const sections: Section[] = [{ title: 'File', rows: file }];

	const camera: Row[] = [];
	if (exif) {
		const make = asString(exif['Make']);
		const model = asString(exif['Model']);
		const lensMake =
			asString(exif['LensMake']) ??
			asString(exif['Lens Make']);
		const lensModel =
			exif['LensModel'] ??
			exif['Lens'] ??
			exif['LensSpecification'];
		const hero: [string, unknown][] = [
			['Make', make],
			['Model', model],
			['LensMake', lensMake],
			['LensModel', lensModel],
		];
		for (const [key, value] of hero)
			if (value)
				camera.push({
					label: prettyLabel(key),
					value: prettyValue(key, value),
				});
		if (exif['Software'])
			camera.push({
				label: prettyLabel('Software'),
				value: prettyValue(
					'Software',
					exif['Software'],
				),
			});
	}
	const rest = buildSections(exif);
	const leftover = rest.find((s) => s.title === 'Camera');
	if (camera.length || leftover)
		sections.push({
			title: 'Camera',
			rows: [...camera, ...(leftover?.rows ?? [])],
		});
	return [...sections, ...rest.filter((s) => s.title !== 'Camera')];
}

/** The loaded layout's first sections, each value a dash. */
export const blankSections: Section[] = [
	{
		title: 'File',
		rows: ['Name', 'Size', 'Type', 'Dimensions'].map((key) => ({
			label: prettyLabel(key),
			value: DASH,
		})),
	},
	{
		title: 'Camera',
		rows: ['Make', 'Model', 'LensMake', 'LensModel'].map((key) => ({
			label: prettyLabel(key),
			value: DASH,
		})),
	},
];

// the gps line shows these
const COORDINATE_LABELS = new Set(
	[
		'latitude',
		'longitude',
		'GPSLatitude',
		'GPSLongitude',
		'GPSLatitudeRef',
		'GPSLongitudeRef',
	].map(prettyLabel),
);

/** Location rows less the ones the coordinate line already shows (iOS showLocation). */
export function locationRows(sections: Section[], gps: GpsPoint | null) {
	const rows = sections.find((s) => s.title === 'Location')?.rows ?? [];
	return gps
		? rows.filter((row) => !COORDINATE_LABELS.has(row.label))
		: rows;
}

// characters; longer values wrap (iOS longValue)
const LONG_VALUE = 22;

/** Short values as tiles, long ones as lines of their own (iOS tiles). */
export function tileSplit(rows: Row[]) {
	return {
		short: rows.filter((row) => row.value.length <= LONG_VALUE),
		long: rows.filter((row) => row.value.length > LONG_VALUE),
	};
}

export function fieldCount(exif: ExifData | null) {
	return exif
		? Object.keys(exif).filter((k) => k !== 'errors').length
		: 0;
}

/** Format, size and field count for the source row (iOS summary). */
export function summary(type: string, size: number, fields: number) {
	const format = type.startsWith('image/')
		? type.slice('image/'.length).replace(/\+.*/, '').toUpperCase()
		: '';
	const count =
		fields === 0
			? 'no metadata'
			: fields === 1
				? '1 field'
				: `${fields} fields`;
	return [format, formatBytes(size), count].filter(Boolean).join(' · ');
}

/** Aspect ratio and megapixels, `16:9  8.3 MP` (iOS ImageAtlasPicture.caption). */
export function caption(width: number, height: number) {
	const mp = (width * height) / 1_000_000;
	const figure =
		mp >= 10
			? mp.toFixed(0)
			: mp >= 0.1
				? mp.toFixed(1)
				: mp.toFixed(2);
	return `${aspect(width, height)}  ${figure} MP`;
}

// iOS ImageAtlasPicture metrics
const PADDING = 16;
const ROOM = 44;
const CAPTION = 16;
const FRAME = 2;
const TALLEST = { share: 0.75, px: 420 };

/** Banner height for a picture of `pixels` across `width`, rules included (iOS canvasFittingHeight). */
export function bannerHeight(
	width: number,
	pixels: { width: number; height: number },
) {
	const room = Math.max(1, width - PADDING * 2 - ROOM);
	const tallest = Math.min(width * TALLEST.share, TALLEST.px);
	const image = Math.max(
		96,
		Math.min((room * pixels.height) / pixels.width, tallest),
	);
	return Math.round(
		PADDING / 2 + ROOM + image + 6 + CAPTION + PADDING + FRAME * 2,
	);
}

export interface Scan {
	/** Red, green and blue counts of opaque-enough pixels, 256 bins each. */
	histogram: [number[], number[], number[]];
	/** Share of pixels not fully opaque. */
	transparent: number;
	/** Share of the visible, not black pixels whose colour sRGB cannot show; null when the profile cannot be read. */
	outside: number | null;
}

/** The file's own RGBA bytes, the same size as the scanned ones, and their space. */
export interface Source {
	pixels: ArrayLike<number>;
	space: SourceSpace;
}

/** Histograms, transparency and the share outside sRGB of RGBA bytes; without `source` the bytes are sRGB, none outside. */
export function scanPixels(data: ArrayLike<number>, source?: Source): Scan {
	const histogram: Scan['histogram'] = [
		new Array<number>(256).fill(0),
		new Array<number>(256).fill(0),
		new Array<number>(256).fill(0),
	];
	let clear = 0;
	let coloured = 0;
	let outside = 0;
	const pixels = Math.floor(data.length / 4);
	const [red, green, blue] = source?.space.curves ?? [];
	const m = source?.space.matrix ?? [];
	for (let i = 0; i < pixels * 4; i += 4) {
		const alpha = data[i + 3]!;
		if (alpha < 255) clear++;
		if (alpha === 0) continue;
		histogram[0][data[i]!]!++;
		histogram[1][data[i + 1]!]!++;
		histogram[2][data[i + 2]!]!++;
		// ios plotChromaticity thresholds
		const own = source?.pixels;
		if (!own || own[i + 3]! < 2) continue;
		const r = red![own[i]!]!;
		const g = green![own[i + 1]!]!;
		const b = blue![own[i + 2]!]!;
		const sr = m[0]! * r + m[1]! * g + m[2]! * b;
		const sg = m[3]! * r + m[4]! * g + m[5]! * b;
		const sb = m[6]! * r + m[7]! * g + m[8]! * b;
		const brightest = Math.max(sr, sg, sb);
		if (brightest <= 0.002) continue;
		coloured++;
		if (Math.min(sr, sg, sb) < -0.01 * brightest) outside++;
	}
	return {
		histogram,
		transparent: pixels ? clear / pixels : 0,
		outside: coloured ? outside / coloured : 0,
	};
}

/** Tallest bin, end bins aside, as they hold clipping (iOS ImageColourScopes.peak). */
export function peak(bins: number[][]) {
	const inner = Math.max(
		0,
		...bins.map((b) =>
			b.length > 2 ? Math.max(...b.slice(1, -1)) : 0,
		),
	);
	return inner > 0
		? inner
		: Math.max(0, ...bins.map((b) => Math.max(...b)));
}

export function percent(share: number) {
	const value = Math.round(share * 1000) / 10;
	return `${value} %`;
}

export function reportText(
	exif: ExifData | null,
	gps: GpsPoint | null,
	fileName: string,
	fileSize: number,
	dims: Dimensions | null,
	colour: Row[] = [],
): string {
	if (!exif && !gps) return '';
	const lines: string[] = [];
	lines.push(`File: ${fileName} (${formatBytes(fileSize)})`);
	if (dims) lines.push(`Dimensions: ${dims.w} × ${dims.h}`);
	lines.push('');
	// as ios reportText
	const known = colour.filter((row) => row.value !== DASH);
	if (known.length)
		lines.push(
			'MÀU SẮC',
			...known.map((row) => `${row.label}: ${row.value}`),
			'',
		);
	if (!exif || Object.keys(exif).length === 0) {
		lines.push('Không tìm thấy siêu dữ liệu EXIF/XMP/IPTC.');
	} else {
		for (const [k, v] of filteredExifEntries(exif)) {
			let val = prettyValue(k, v);
			if (val.length > MAX_REPORT_VALUE_CHARS) {
				val = `${val.slice(0, MAX_REPORT_VALUE_CHARS)} … (truncated)`;
			}
			lines.push(`${prettyLabel(k)}: ${val}`);
		}
	}
	if (gps) {
		lines.push('');
		lines.push(
			`GPS: ${gps.lat.toFixed(6)}, ${gps.lon.toFixed(6)}${gps.alt !== undefined ? ` alt ${Math.round(gps.alt)}m` : ''}`,
		);
	}
	return lines.join('\n');
}
