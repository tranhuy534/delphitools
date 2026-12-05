export type ZineFoldId = 'mini-8' | 'accordion';

export interface ZinePlacement {
	page: number;
	col: number;
	row: number;
	rotation: number;
}

export interface FoldLine {
	axis: 'v' | 'h';
	pos: number;
	kind: 'mountain' | 'valley';
}

export interface CutLine {
	x1: number;
	y1: number;
	x2: number;
	y2: number;
}

export interface ZineSide {
	side: 'front' | 'back';
	placements: ZinePlacement[];
}

export interface ZineFoldLayout {
	foldId: ZineFoldId;
	cols: number;
	rows: number;
	pageCount: number;
	sides: ZineSide[];
	foldLines: FoldLine[];
	cutLines: CutLine[];
	duplexFlip?: 'short-edge' | 'long-edge';
	instructions: string[];
}

export interface ZineFoldOption {
	id: ZineFoldId;
	name: string;
	tagline: string;
	description: string;
	configurablePanels: boolean;
	panelOptions?: number[];
	supportsDoubleSided: boolean;
	supportsSplit: boolean;
}

const MINI_8_OPTION: ZineFoldOption = {
	id: 'mini-8',
	name: 'Zine mini 8 trang',
	tagline: 'Cắt khe và gấp cổ điển',
	description:
		'Zine cổ điển từ một tờ giấy. Ba nếp gấp và một đường cắt ở giữa biến tờ ' +
		'giấy thành tập sách 8 trang, in một mặt.',
	configurablePanels: false,
	supportsDoubleSided: false,
	supportsSplit: false,
};

export const ZINE_FOLDS: ZineFoldOption[] = [
	MINI_8_OPTION,
	{
		id: 'accordion',
		name: 'Gấp đàn xếp',
		tagline: 'Dải gấp zíc zắc',
		description:
			'Gấp zíc zắc kiểu đàn xếp, không cần cắt. In một mặt tạo thành dải ' +
			'panorama mở ra; in hai mặt tạo thành tập sách liên tục, đọc mặt trước ' +
			'rồi lật sang mặt sau.',
		configurablePanels: true,
		panelOptions: [4, 6, 8],
		supportsDoubleSided: true,
		supportsSplit: true,
	},
];

export function getFoldOption(id: ZineFoldId): ZineFoldOption {
	return ZINE_FOLDS.find((f) => f.id === id) ?? MINI_8_OPTION;
}

function buildMini8(): ZineFoldLayout {
	const placements: ZinePlacement[] = [
		// top row rotates
		{ page: 5, col: 0, row: 0, rotation: 180 },
		{ page: 4, col: 1, row: 0, rotation: 180 },
		{ page: 3, col: 2, row: 0, rotation: 180 },
		{ page: 2, col: 3, row: 0, rotation: 180 },
		// bottom row upright
		{ page: 6, col: 0, row: 1, rotation: 0 },
		{ page: 7, col: 1, row: 1, rotation: 0 },
		{ page: 8, col: 2, row: 1, rotation: 0 },
		{ page: 1, col: 3, row: 1, rotation: 0 },
	];

	return {
		foldId: 'mini-8',
		cols: 4,
		rows: 2,
		pageCount: 8,
		sides: [{ side: 'front', placements }],
		foldLines: [
			{ axis: 'v', pos: 0.25, kind: 'valley' },
			{ axis: 'v', pos: 0.5, kind: 'mountain' },
			{ axis: 'v', pos: 0.75, kind: 'valley' },
			{ axis: 'h', pos: 0.5, kind: 'mountain' },
		],
		cutLines: [{ x1: 0.25, y1: 0.5, x2: 0.75, y2: 0.5 }],
		instructions: [
			'In trang giấy theo chiều ngang, một mặt.',
			'Gấp đôi theo chiều dọc (mép trên chạm mép dưới).',
			'Mở ra, rồi gấp đôi theo chiều ngang (mép phải sang mép trái).',
			'Gấp đôi theo chiều ngang thêm lần nữa.',
			'Mở hoàn toàn — bạn sẽ thấy 8 ô.',
			'Cắt theo đường đỏ nằm ngang ở giữa, chỉ cắt qua hai cột trung tâm.',
			'Gấp dọc lại, đẩy hai đầu vào nhau để tạo thành tập sách.',
		],
	};
}

// short-edge duplex page order
function buildAccordion(
	panels: number,
	doubleSided: boolean,
	split: boolean,
): ZineFoldLayout {
	const n = Math.max(2, Math.round(panels));
	const rows = split ? 2 : 1;

	const buildSide = (side: 'front' | 'back'): ZineSide => {
		const placements: ZinePlacement[] = [];
		for (let r = 0; r < rows; r++) {
			for (let c = 0; c < n; c++) {
				const page =
					side === 'front' ? c + 1 : n + 1 + c;
				placements.push({
					page,
					col: c,
					row: r,
					rotation: 0,
				});
			}
		}
		return { side, placements };
	};

	const sides: ZineSide[] = [buildSide('front')];
	if (doubleSided) sides.push(buildSide('back'));

	const foldLines: FoldLine[] = [];
	for (let i = 1; i < n; i++) {
		foldLines.push({
			axis: 'v',
			pos: i / n,
			kind: i % 2 === 1 ? 'valley' : 'mountain',
		});
	}

	const cutLines: CutLine[] = split
		? [{ x1: 0, y1: 0.5, x2: 1, y2: 0.5 }]
		: [];

	const foldStep =
		`Gấp ${split ? 'mỗi dải' : 'tờ giấy'} thành ${n} ô dọc bằng nhau ` +
		'theo kiểu zíc zắc — nếp đầu gấp về phía bạn, nếp tiếp theo gấp ra xa, ' +
		'cứ thế luân phiên.';
	const cutStep =
		'Cắt đôi tờ giấy theo đường đỏ nằm ngang để được hai dải giống nhau.';

	const instructions = doubleSided
		? [
				'In hai mặt. Trong hộp thoại in, chọn in hai mặt và ' +
					'“Lật cạnh ngắn” để mặt sau khớp chính xác.',
				...(split ? [cutStep] : []),
				foldStep,
				'Miết chắc từng nếp gấp.',
				`Đọc các ô mặt trước từ trái sang phải (trang 1–${n}), sau đó lật dải ` +
					`qua mép phải để đọc tiếp mặt sau (trang ${n + 1}–${n * 2}).` +
					(split
						? ' Bạn sẽ có hai bản giống nhau.'
						: ''),
			]
		: [
				'In trang giấy theo chiều ngang, một mặt.',
				...(split ? [cutStep] : []),
				foldStep,
				'Miết chắc từng nếp gấp.',
				'Đọc các ô từ trái sang phải (trang 1 là ô ngoài cùng bên trái). Mở ' +
					(split
						? 'ra để xem dải gấp — bạn sẽ có hai bản giống nhau.'
						: 'hoàn toàn để xem toàn bộ dải panorama.'),
			];

	return {
		foldId: 'accordion',
		cols: n,
		rows,
		// split lanes duplicate pages
		pageCount: doubleSided ? n * 2 : n,
		sides,
		foldLines,
		cutLines,
		duplexFlip: doubleSided ? 'short-edge' : undefined,
		instructions,
	};
}

export interface FoldParams {
	panels?: number;
	doubleSided?: boolean;
	split?: boolean;
}

export function buildFoldLayout(
	id: ZineFoldId,
	params: FoldParams = {},
): ZineFoldLayout {
	switch (id) {
		case 'accordion':
			return buildAccordion(
				params.panels ?? 8,
				params.doubleSided ?? false,
				params.split ?? false,
			);
		case 'mini-8':
		default:
			return buildMini8();
	}
}
