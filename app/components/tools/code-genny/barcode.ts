export type BarcodeType =
	| 'microqr'
	| 'datamatrix'
	| 'azteccode'
	| 'pdf417'
	| 'code128'
	| 'code39'
	| 'ean13'
	| 'upca';

export interface BarcodeInfo {
	name: string;
	category: '2d' | '1d';
	charHint: string;
	allowedPattern: RegExp;
	inventor: string;
	year: string;
	description: string;
	placeholder: string;
	validate?: (value: string) => string | null;
}

// eslint rejects ascii range
const ASCII = /^\p{ASCII}*$/u;
const CODE39 = /^[A-Z0-9\-. $/+%]*$/;
const DIGITS = /^\d*$/;

export function mod10CheckDigit(
	digits: string,
	evenWeight: number,
	oddWeight: number,
): number {
	let sum = 0;
	for (let i = 0; i < digits.length; i++) {
		sum +=
			(digits.charCodeAt(i) - 48) *
			(i % 2 === 0 ? evenWeight : oddWeight);
	}
	return (10 - (sum % 10)) % 10;
}

export const BARCODE_TYPES: Record<BarcodeType, BarcodeInfo> = {
	microqr: {
		name: 'Micro QR',
		category: '2d',
		charHint: 'Chữ cái, chữ số và ký hiệu',
		allowedPattern: ASCII,
		inventor: 'Denso Wave',
		year: '2004',
		description:
			'Phiên bản QR nhỏ gọn dành cho không gian hạn chế, chỉ sử dụng một mẫu định vị.',
		placeholder: 'Văn bản ngắn hoặc URL',
	},
	datamatrix: {
		name: 'Data Matrix',
		category: '2d',
		charHint: 'Chữ cái, chữ số và ký hiệu',
		allowedPattern: ASCII,
		inventor: 'International Data Matrix Inc. (RVSI Acuity CiMatrix)',
		year: '1987',
		description:
			'Được dùng rộng rãi trong điện tử, y tế và logistics. Có thể mã hóa tối đa 2.335 ký tự chữ và số.',
		placeholder: 'Mã sản phẩm hoặc số sê-ri',
	},
	azteccode: {
		name: 'Aztec Code',
		category: '2d',
		charHint: 'Chữ cái, chữ số và ký hiệu',
		allowedPattern: ASCII,
		inventor: 'Andrew Longacre Jr. (Welch Allyn)',
		year: '1995',
		description:
			'Được đặt tên theo hình dáng giống kim tự tháp Aztec, thường dùng trên thẻ lên máy bay và vé của Deutsche Bahn.',
		placeholder: 'Thông tin thẻ lên máy bay hoặc vé',
	},
	pdf417: {
		name: 'PDF417',
		category: '2d',
		charHint: 'Chữ cái, chữ số và ký hiệu',
		allowedPattern: ASCII,
		inventor: 'Ynjiun Paul Wang (Symbol Technologies)',
		year: '1991',
		description:
			'Tệp dữ liệu di động gồm 4 vạch và khoảng trống trong 17 mô-đun, thường dùng trên giấy tờ tùy thân, nhãn vận chuyển và thẻ lên máy bay.',
		placeholder: 'Thông tin giấy tờ tùy thân hoặc giấy phép',
	},
	code128: {
		name: 'Code 128',
		category: '1d',
		charHint: 'Chữ cái, chữ số và ký hiệu',
		allowedPattern: ASCII,
		inventor: 'Computer Identics Corporation',
		year: '1981',
		description:
			'Mã vạch mật độ cao dành cho dữ liệu chữ và số, được dùng rộng rãi trong vận chuyển và đóng gói.',
		placeholder: 'ABC-12345',
	},
	code39: {
		name: 'Code 39',
		category: '1d',
		charHint: 'Chữ hoa A-Z, số 0-9 và các ký tự - . $ / + % cùng dấu cách',
		allowedPattern: CODE39,
		inventor: 'David Allais & Ray Stevens (Intermec)',
		year: '1974',
		description:
			'Một trong những mã vạch chữ-số đầu tiên, hiện vẫn được dùng trong ngành ô tô, quốc phòng và y tế.',
		placeholder: 'CODE39TEST',
		validate: (value) =>
			CODE39.test(value)
				? null
				: 'Code 39 chỉ hỗ trợ chữ hoa A-Z, số 0-9 và các ký tự - . $ / + % cùng dấu cách',
	},
	ean13: {
		name: 'EAN-13',
		category: '1d',
		charHint: 'Chỉ gồm chữ số (12–13 số)',
		allowedPattern: DIGITS,
		inventor: 'George Laurer (IBM), adapted from UPC',
		year: '1976',
		description:
			'Mã số sản phẩm châu Âu, tiêu chuẩn mã vạch bán lẻ được sử dụng trên toàn thế giới.',
		placeholder: '5901234123457',
		validate: (value) => {
			if (value.length === 0) return null;
			if (!/^\d{12,13}$/.test(value)) {
				return 'EAN-13 cần đúng 12 hoặc 13 chữ số';
			}
			if (value.length === 13) {
				const expected = mod10CheckDigit(
					value.slice(0, 12),
					1,
					3,
				);
				if (value.charCodeAt(12) - 48 !== expected) {
					return `Số kiểm tra phải là ${expected}. Hoặc chỉ nhập 12 chữ số đầu để tự điền số này`;
				}
			}
			return null;
		},
	},
	upca: {
		name: 'UPC-A',
		category: '1d',
		charHint: 'Chỉ gồm chữ số (11–12 số)',
		allowedPattern: DIGITS,
		inventor: 'George Laurer (IBM)',
		year: '1973',
		description:
			'Mã sản phẩm toàn cầu, một trong những mã vạch bán lẻ đầu tiên và vẫn phổ biến tại Bắc Mỹ.',
		placeholder: '012345678905',
		validate: (value) => {
			if (value.length === 0) return null;
			if (!/^\d{11,12}$/.test(value)) {
				return 'UPC-A cần đúng 11 hoặc 12 chữ số';
			}
			if (value.length === 12) {
				const expected = mod10CheckDigit(
					value.slice(0, 11),
					3,
					1,
				);
				if (value.charCodeAt(11) - 48 !== expected) {
					return `Số kiểm tra phải là ${expected}. Hoặc chỉ nhập 11 chữ số đầu để tự điền số này`;
				}
			}
			return null;
		},
	},
};

export const TYPE_LIST = Object.entries(BARCODE_TYPES) as [
	BarcodeType,
	BarcodeInfo,
][];

export const BWIP_BCID: Record<BarcodeType, string> = {
	microqr: 'microqrcode',
	datamatrix: 'datamatrix',
	azteccode: 'azteccode',
	pdf417: 'pdf417',
	code128: 'code128',
	code39: 'code39',
	ean13: 'ean13',
	upca: 'upca',
};

export function isContentCompatible(
	content: string,
	type: BarcodeType,
): boolean {
	if (!content) return true;
	return BARCODE_TYPES[type].allowedPattern.test(content);
}

export function filterContent(content: string, type: BarcodeType): string {
	const text = type === 'code39' ? content.toUpperCase() : content;
	const pattern = BARCODE_TYPES[type].allowedPattern;
	return text
		.split('')
		.filter((char) => pattern.test(char))
		.join('');
}

export function friendlyBwipError(err: unknown): string {
	const raw =
		err instanceof Error
			? err.message
			: 'Không thể tạo mã vạch';
	return raw.replace(/^(bwipp\.[^:]*|bwip-js):\s*/, '');
}
