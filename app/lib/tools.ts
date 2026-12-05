// ios requires extensions
export const AUDIO_ACCEPT = [
	'audio/*',
	'.mp3',
	'.m4a',
	'.wav',
	'.aac',
	'.flac',
	'.ogg',
	'.oga',
	'.opus',
	'.aiff',
	'.caf',
];

export const VIDEO_ACCEPT = [
	'video/*',
	'.mp4',
	'.m4v',
	'.mov',
	'.webm',
	'.mkv',
	'.avi',
];
export const SUBTITLE_ACCEPT = ['.srt', '.vtt'];
export const TEXT_ACCEPT = ['.md', '.txt', 'text/markdown', 'text/plain'];

export const COLOUR_OUTPUT = 'colour';

export const acceptAttr = (list: readonly string[]): string => list.join(',');

export type IconName = string;

export interface Tool {
	id: string;
	name: string;
	description: string;
	icon: IconName;
	href: string;
	beta?: boolean;
	external?: boolean;
	// opens magazine page
	magazine?: boolean;
	route?: string;
	highlight?: boolean;
	atlas?: boolean;
	// kit-built; drawer marker
	canon?: boolean;
	// may exceed 1200 px
	expands?: boolean;
	accepts?: string[];
	carryColour?: boolean;
	// same vocabulary as accepts
	produces?: string[];
	keywords?: string[];
	// registry file when not id
	component?: string;
}

export interface ToolCategory {
	id: string;
	name: string;
	tools: Tool[];
}

export const toolCategories: ToolCategory[] = [
	{
		id: 'social-media',
		name: 'Mạng xã hội',
		tools: [
			{
				id: 'matte-genny',
				name: 'Trình tạo nền (Matte)',
				description:
					'Đặt ảnh không vuông lên nền vuông',
				icon: 'square',
				href: '/tools/matte-genny',
				canon: true,
				expands: true,
				produces: ['image/png'],
				accepts: ['image/*'],
			},
			{
				id: 'scroll-genny',
				name: 'Trình tạo cuộn liền mạch',
				description:
					'Chia ảnh cho cuộn album Instagram',
				icon: 'gallery-vertical',
				href: '/tools/scroll-genny',
				canon: true,
				expands: true,
				produces: ['image/png'],
				accepts: ['image/*'],
			},
			{
				id: 'social-cropper',
				name: 'Cắt ảnh mạng xã hội',
				description:
					'Cắt ảnh cho Instagram, Bluesky và Threads',
				icon: 'crop',
				href: '/tools/social-cropper',
				produces: ['image/png'],
				accepts: ['image/*'],
				canon: true,
				expands: true,
			},
			{
				id: 'watermarker',
				name: 'Tạo dấu chìm',
				description: 'Thêm dấu chìm vào ảnh',
				icon: 'stamp',
				href: '/tools/watermarker',
				canon: true,
				expands: true,
				produces: ['image/png'],
				accepts: ['image/*'],
			},
		],
	},
	{
		id: 'colour',
		name: 'Màu sắc',
		tools: [
			{
				id: 'colour-atlas',
				name: 'Atlas màu',
				description:
					'Tất cả thông tin về một màu trên một trang',
				icon: 'swatch-book',
				href: '/tools/colour-atlas',
				atlas: true,
				carryColour: true,
				canon: true,
				expands: true,
			},
			{
				id: 'colorblind-sim',
				name: 'Mô phỏng mù màu',
				description:
					'Mô phỏng cách người mù màu nhìn thấy',
				icon: 'eye',
				href: '/tools/colorblind-sim',
				accepts: ['image/*'],
				carryColour: true,
				canon: true,
				expands: true,
			},
			{
				id: 'colour-converter',
				name: 'Chuyển đổi màu',
				description: 'Chuyển đổi giữa các định dạng màu',
				icon: 'pipette',
				href: '/tools/colour-converter',
				produces: [COLOUR_OUTPUT],
				carryColour: true,
				canon: true,
				expands: true,
			},
			{
				id: 'contrast-checker',
				name: 'Kiểm tra độ tương phản',
				description:
					'Kiểm tra độ tương phản theo WCAG',
				icon: 'contrast',
				href: '/tools/contrast-checker',
				carryColour: true,
				canon: true,
			},
			{
				id: 'gradient-genny',
				name: 'Trình tạo gradient',
				description:
					'Tạo gradient tuyến tính, góc và tự do',
				icon: 'blend',
				href: '/tools/gradient-genny',
				produces: ['image/png'],
				carryColour: true,
				canon: true,
				expands: true,
			},
			{
				id: 'harmony-genny',
				name: 'Trình tạo sắc độ',
				description: 'Tạo các bảng phối màu hòa hợp',
				icon: 'rainbow',
				href: '/tools/harmony-genny',
				carryColour: true,
				canon: true,
			},
			{
				id: 'palette-collection',
				name: 'Bộ sưu tập bảng màu',
				description: 'Khám phá các bảng màu được tuyển chọn',
				icon: 'library',
				href: '/tools/palette-collection',
				canon: true,
			},
			{
				id: 'palette-extractor',
				name: 'Trích xuất bảng màu',
				description:
					'Trích xuất bảng màu từ ảnh',
				icon: 'palette',
				href: '/tools/palette-extractor',
				accepts: ['image/*'],
				canon: true,
				expands: true,
			},
			{
				id: 'palette-genny',
				name: 'Trình tạo bảng màu',
				description:
					'Tạo bảng màu đẹp',
				icon: 'pen-line',
				href: '/tools/palette-genny',
				produces: ['image/png'],
				canon: true,
			},
			{
				id: 'pixel-picker',
				name: 'Chọn màu từ điểm ảnh',
				description:
					'Lấy màu từ ảnh bằng kính lúp',
				icon: 'crosshair',
				href: '/tools/pixel-picker',
				produces: [COLOUR_OUTPUT],
				accepts: ['image/*'],
				canon: true,
				expands: true,
			},
			{
				id: 'tailwind-shades',
				name: 'Trình tạo sắc độ Tailwind',
				description: 'Tạo thang màu Tailwind',
				icon: 'wind',
				href: '/tools/tailwind-shades',
				carryColour: true,
				canon: true,
			},
		],
	},
	{
		id: 'img-assets',
		name: 'Ảnh và tài nguyên',
		tools: [
			{
				id: 'image-atlas',
				name: 'Atlas ảnh',
				description:
					'Tất cả thông tin về một ảnh trên một trang',
				icon: 'image',
				href: '/tools/image-atlas',
				atlas: true,
				accepts: ['image/*'],
				beta: true,
				canon: true,
				expands: true,
			},
			{
				id: 'substrata',
				name: 'Substrata',
				description:
					'Chỉnh sửa, sắp xếp và chú thích ảnh trong trình duyệt',
				icon: 'substrata',
				href: '/editor',
				route: 'editor',
				accepts: ['image/*'],
				beta: true,
				highlight: true,
			},
			{
				id: 'errata',
				name: 'Errata',
				description:
					'Chỉnh sửa PDF trực tiếp trong trình duyệt',
				icon: 'errata',
				href: '/errata',
				route: 'errata',
				accepts: ['application/pdf', 'image/*'],
				beta: true,
			},
			{
				id: 'artwork-enhancer',
				name: 'Tăng cường tác phẩm',
				description:
					'Thêm lớp nhiễu màu vào tác phẩm',
				icon: 'sparkles',
				href: '/tools/artwork-enhancer',
				produces: ['image/png'],
				accepts: ['image/*'],
				canon: true,
				expands: true,
			},
			{
				id: 'background-remover',
				name: 'Xóa nền',
				description:
					'Tự động xóa nền khỏi ảnh',
				icon: 'eraser',
				href: '/tools/background-remover',
				produces: ['image/png'],
				accepts: ['image/*'],
				beta: true,
				canon: true,
				expands: true,
			},
			{
				id: 'favicon-genny',
				name: 'Trình tạo favicon',
				description: 'Tạo favicon từ mọi ảnh',
				icon: 'image',
				href: '/tools/favicon-genny',
				canon: true,
				produces: [
					'image/png',
					'image/x-icon',
					'application/zip',
				],
				accepts: ['image/*'],
			},
			{
				id: 'image-clipper',
				name: 'Cắt mép ảnh',
				description:
					'Cắt bỏ phần trong suốt thừa của ảnh PNG',
				icon: 'crop',
				href: '/tools/image-clipper',
				produces: ['image/png'],
				accepts: ['.png'],
				canon: true,
				expands: true,
			},
			{
				id: 'image-compressor',
				name: 'Nén ảnh',
				description:
					'Nén file JPEG, WebP, PNG và AVIF',
				icon: 'shrink',
				href: '/tools/image-compressor',
				canon: true,
				produces: [
					'image/webp',
					'image/jpeg',
					'image/png',
					'image/avif',
				],
				accepts: ['image/*'],
			},
			{
				id: 'image-converter',
				name: 'Chuyển đổi ảnh',
				description:
					'Chuyển đổi PNG, JPEG, WebP, JXL, GIF, BMP, TIFF, ICO, ICNS kèm đổi kích thước',
				icon: 'refresh-cw',
				href: '/tools/image-converter',
				canon: true,
				expands: true,
				produces: [
					'image/png',
					'image/jpeg',
					'image/webp',
					'image/gif',
					'image/tiff',
					'image/x-icon',
					'application/zip',
				],
				accepts: ['image/*', '.jxl'],
			},
			{
				id: 'image-deskewer',
				name: 'Chỉnh ảnh lệch',
				description:
					'Thẳng ảnh bằng cách căn các góc',
				icon: 'vector-square',
				href: '/tools/image-deskewer',
				produces: ['image/png'],
				accepts: ['image/*'],
				canon: true,
				expands: true,
			},
			{
				id: 'image-ditherer',
				name: 'Tạo hiệu ứng dither',
				description:
					'Giảm số màu ảnh để tiết kiệm dung lượng',
				icon: 'grip',
				href: '/tools/image-ditherer',
				produces: ['image/png', 'application/zip'],
				accepts: ['image/*'],
				canon: true,
				expands: true,
			},
			{
				id: 'image-masker',
				name: 'Tạo mặt nạ ảnh',
				description: 'Cắt ảnh theo hình dạng',
				icon: 'shapes',
				href: '/tools/image-masker',
				produces: ['image/png'],
				accepts: ['image/*'],
				canon: true,
				expands: true,
			},
			{
				id: 'image-splitter',
				name: 'Cắt ảnh thành ô',
				description: 'Chia ảnh thành nhiều ô',
				icon: 'scissors',
				href: '/tools/image-splitter',
				canon: true,
				expands: true,
				produces: ['image/png'],
				accepts: ['image/*'],
			},
			{
				id: 'image-stitcher',
				name: 'Ghép ảnh',
				description: 'Ghép nhiều ảnh thành một',
				icon: 'combine',
				href: '/tools/image-stitcher',
				canon: true,
				expands: true,
				produces: [
					'image/png',
					'image/jpeg',
					'image/webp',
					'image/jxl',
				],
				accepts: ['image/*'],
			},
			{
				id: 'image-tracer',
				name: 'Chuyển ảnh thành vector',
				description:
					'Chuyển ảnh bitmap thành vector SVG',
				icon: 'scan-line',
				href: '/tools/image-tracer',
				produces: ['image/svg+xml'],
				accepts: ['image/*'],
				canon: true,
				expands: true,
			},
			{
				id: 'metadata-stripper',
				name: 'Xóa siêu dữ liệu',
				description:
					'Xóa siêu dữ liệu EXIF và GPS khỏi ảnh',
				icon: 'shield-check',
				href: '/tools/metadata-stripper',
				canon: true,
				produces: [
					'image/jpeg',
					'image/png',
					'image/webp',
					'image/gif',
					'application/pdf',
				],
				accepts: ['image/*', 'application/pdf'],
			},
			{
				id: 'paste-image',
				name: 'Dán ảnh',
				description:
					'Dán và tải ảnh từ bộ nhớ tạm',
				icon: 'clipboard-paste',
				href: '/tools/paste-image',
				produces: ['image/png'],
				accepts: ['image/*'],
				canon: true,
				expands: true,
			},
			{
				id: 'placeholder-genny',
				name: 'Trình tạo ảnh giữ chỗ',
				description: 'Tạo ảnh giữ chỗ',
				icon: 'layout-grid',
				href: '/tools/placeholder-genny',
				produces: ['image/png', 'image/svg+xml'],
				canon: true,
				expands: true,
			},
			{
				id: 'svg-optimiser',
				name: 'Tối ưu SVG',
				description: 'Tối ưu và nén file SVG',
				icon: 'file-image',
				href: '/tools/svg-optimiser',
				canon: true,
				produces: ['image/svg+xml'],
				accepts: ['.svg'],
			},
			{
				id: 'base64-image-encoder',
				name: 'Mã hóa ảnh Base64',
				description:
					'Chuyển ảnh thành chuỗi Base64 để nhúng CSS/HTML',
				icon: 'file-code',
				href: '/tools/base64-image-encoder',
				accepts: ['image/*'],
				canon: true,
			},
		],
	},
	{
		id: 'audio-video',
		name: 'Âm thanh và Video',
		tools: [
			{
				id: 'audio-atlas',
				name: 'Atlas âm thanh',
				description:
					'Tất cả thông tin về một file âm thanh',
				icon: 'audio-lines',
				href: '/tools/audio-atlas',
				atlas: true,
				accepts: AUDIO_ACCEPT,
				canon: true,
				expands: true,
			},
			{
				id: 'video-atlas',
				name: 'Atlas video',
				description: 'Tất cả thông tin về một file video',
				icon: 'clapperboard',
				href: '/tools/video-atlas',
				canon: true,
				atlas: true,
				accepts: VIDEO_ACCEPT,
			},
			{
				id: 'audio-extractor',
				name: 'Tách âm thanh',
				description:
					'Tách âm thanh từ file video',
				icon: 'file-audio',
				href: '/tools/audio-extractor',
				canon: true,
				produces: [
					'audio/wav',
					'audio/mp4',
					'audio/ogg',
					'audio/flac',
				],
				accepts: VIDEO_ACCEPT,
			},
			{
				id: 'audio-normaliser',
				name: 'Chuẩn hóa âm lượng',
				description: 'Chuẩn hóa độ lớn âm thanh',
				icon: 'gauge',
				href: '/tools/audio-normaliser',
				canon: true,
				produces: ['audio/wav'],
				accepts: AUDIO_ACCEPT,
			},
			{
				id: 'audio-trimmer',
				name: 'Cắt âm thanh',
				description:
					'Cắt, làm mờ âm thanh và xuất WAV',
				icon: 'scissors',
				href: '/tools/audio-trimmer',
				canon: true,
				produces: ['audio/wav'],
				accepts: AUDIO_ACCEPT,
			},
			{
				id: 'auto-subtitle',
				name: 'Tạo phụ đề tự động',
				description:
					'Chuyển âm thanh và video thành phụ đề',
				icon: 'captions',
				href: '/tools/auto-subtitle',
				canon: true,
				produces: ['.srt', '.vtt'],
				accepts: [...AUDIO_ACCEPT, ...VIDEO_ACCEPT],
			},
			{
				id: 'frame-extractor',
				name: 'Trích xuất khung hình',
				description:
					'Lấy ảnh tĩnh và bảng ảnh từ video',
				icon: 'film',
				href: '/tools/frame-extractor',
				canon: true,
				expands: true,
				produces: ['image/png', 'application/zip'],
				accepts: VIDEO_ACCEPT,
			},
			{
				id: 'screen-recorder',
				name: 'Quay màn hình',
				description:
					'Quay màn hình kèm âm thanh tab hoặc micro trên trình duyệt hỗ trợ',
				icon: 'monitor-up',
				href: '/tools/screen-recorder',
				produces: ['video/webm'],
				canon: true,
			},
			{
				id: 'subtitle-converter',
				name: 'Chuyển đổi phụ đề',
				description:
					'Chuyển đổi, dịch thời gian và đổi tỷ lệ phụ đề SRT/VTT',
				icon: 'captions',
				href: '/tools/subtitle-converter',
				produces: ['.srt', '.vtt'],
				accepts: SUBTITLE_ACCEPT,
				canon: true,
			},
			{
				id: 'subtitle-studio',
				name: 'Studio phụ đề',
				description: 'Chèn phụ đề vào video',
				icon: 'subtitles',
				href: '/tools/subtitle-studio',
				produces: ['video/webm'],
				accepts: [...VIDEO_ACCEPT, ...SUBTITLE_ACCEPT],
				canon: true,
			},
			{
				id: 'timecode-calc',
				name: 'Tính toán timecode',
				description:
					'Cộng, trừ timecode và hỗ trợ drop-frame',
				icon: 'clock',
				href: '/tools/timecode-calc',
				canon: true,
			},
			{
				id: 'video-muter',
				name: 'Tắt tiếng video',
				description: 'Xóa âm thanh khỏi video',
				icon: 'volume-x',
				href: '/tools/video-muter',
				canon: true,
				produces: ['video/mp4', 'video/webm'],
				accepts: VIDEO_ACCEPT,
			},
			{
				id: 'video-to-gif',
				name: 'Video sang GIF',
				description:
					'Chuyển đoạn video thành GIF lặp',
				icon: 'clapperboard',
				href: '/tools/video-to-gif',
				canon: true,
				produces: ['image/gif'],
				accepts: VIDEO_ACCEPT,
			},
			{
				id: 'video-trimmer',
				name: 'Cắt video',
				description: 'Cắt đoạn đầu/cuối của video',
				icon: 'scissors',
				href: '/tools/video-trimmer',
				canon: true,
				produces: ['video/mp4', 'video/webm'],
				accepts: VIDEO_ACCEPT,
			},
			{
				id: 'voice-recorder',
				name: 'Ghi âm',
				description:
					'Ghi ghi chú giọng nói trên trình duyệt',
				icon: 'mic',
				href: '/tools/voice-recorder',
				produces: ['audio/webm'],
				canon: true,
			},
			{
				id: 'waveform-genny',
				name: 'Trình tạo dạng sóng',
				description:
					'Tạo dạng sóng âm thanh dưới dạng PNG hoặc SVG',
				icon: 'audio-waveform',
				href: '/tools/waveform-genny',
				canon: true,
				expands: true,
				produces: ['image/png', 'image/svg+xml'],
				accepts: AUDIO_ACCEPT,
			},
		],
	},
	{
		id: 'typo-text',
		name: 'Chữ và văn bản',
		tools: [
			{
				id: 'doc-converter',
				name: 'Chuyển đổi tài liệu',
				description:
					'Chuyển đổi Markdown, HTML, Word, LaTeX, EPUB và nhiều định dạng',
				icon: 'file-type-2',
				href: '/tools/doc-converter',
				canon: true,
				produces: [
					'.md',
					'.html',
					'.docx',
					'.epub',
					'.txt',
				],
				accepts: [
					'.md',
					'.html',
					'.docx',
					'.tex',
					'.epub',
				],
			},
			{
				id: 'text-editor',
				name: 'Trình soạn thảo văn bản',
				description: 'Soạn thảo Markdown không gây phân tâm',
				icon: 'pen-line',
				href: '/tools/text-editor',
				canon: true,
				accepts: TEXT_ACCEPT,
			},
			{
				id: 'font-explorer',
				name: 'Khám phá file font',
				description: 'Xem thông tin bên trong file font',
				icon: 'file-type',
				href: '/tools/font-explorer',
				canon: true,
				expands: true,
				accepts: ['.ttf', '.otf', '.woff', '.woff2'],
			},
			{
				id: 'glyph-browser',
				name: 'Duyệt ký tự',
				description: 'Duyệt các ký tự Unicode',
				icon: 'type',
				href: '/tools/glyph-browser',
				canon: true,
			},
			{
				id: 'large-type',
				name: 'Văn bản cỡ lớn',
				description: 'Hiển thị văn bản thật lớn',
				icon: 'case-upper',
				href: '/tools/large-type',
				canon: true,
				expands: true,
			},
			{
				id: 'line-height-calc',
				name: 'Tính khoảng cách dòng',
				description: 'Tính khoảng cách dòng phù hợp',
				icon: 'type',
				href: '/tools/line-height-calc',
				canon: true,
			},
			{
				id: 'paper-sizes',
				name: 'Kích thước giấy',
				description: 'Tra cứu kích thước các loại giấy',
				icon: 'file-text',
				href: '/tools/paper-sizes',
				canon: true,
				expands: true,
			},
			{
				id: 'px-to-rem',
				name: 'PX sang REM',
				description: 'Chuyển đổi pixel sang đơn vị REM',
				icon: 'ruler',
				href: '/tools/px-to-rem',
				canon: true,
				keywords: ['rem to px'],
			},
			{
				id: 'text-diff',
				name: 'So sánh văn bản',
				description:
					'So sánh hai văn bản và đánh dấu khác biệt',
				icon: 'git-compare',
				href: '/tools/text-diff',
				accepts: ['text/*', '.txt', '.md'],
				canon: true,
			},
			{
				id: 'typo-calc',
				name: 'Máy tính chữ',
				description:
					'Chuyển đổi giữa các đơn vị chữ',
				icon: 'hash',
				href: '/tools/typo-calc',
				canon: true,
			},
			{
				id: 'word-counter',
				name: 'Đếm từ',
				description: 'Đếm từ, ký tự và nhiều thông tin khác',
				icon: 'book-open',
				href: '/tools/word-counter',
				canon: true,
			},
		],
	},
	{
		id: 'pdf',
		name: 'PDF',
		tools: [
			{
				id: 'pdf-preflight',
				name: 'Kiểm tra PDF',
				description:
					'Kiểm tra PDF trước khi in',
				icon: 'file-search',
				href: '/tools/pdf-preflight',
				canon: true,
				accepts: ['.pdf'],
			},
			{
				id: 'pdf-organiser',
				name: 'Sắp xếp PDF',
				description:
					'Hợp nhất, tách và sắp xếp trang PDF',
				icon: 'file-stack',
				href: '/tools/pdf-organiser',
				canon: true,
				produces: [
					'application/pdf',
					'application/zip',
				],
				accepts: ['.pdf'],
			},
			{
				id: 'image-to-pdf',
				name: 'Ảnh sang PDF',
				description: 'Chuyển ảnh thành PDF',
				icon: 'file-image',
				href: '/tools/image-to-pdf',
				canon: true,
				produces: ['application/pdf'],
				accepts: ['image/*'],
			},
			{
				id: 'pdf-to-images',
				name: 'PDF sang ảnh',
				description: 'Chuyển trang PDF thành ảnh',
				icon: 'images',
				href: '/tools/pdf-to-images',
				component: 'image-to-pdf',
				canon: true,
				produces: [
					'image/png',
					'image/jpeg',
					'image/webp',
					'application/zip',
				],
				accepts: ['.pdf'],
			},
			{
				id: 'pdf-rotate-crop',
				name: 'Xoay và cắt PDF',
				description:
					'Xoay hoặc cắt trang và toàn bộ tài liệu',
				icon: 'crop',
				href: '/tools/pdf-rotate-crop',
				canon: true,
				produces: ['application/pdf'],
				accepts: ['.pdf'],
			},
			{
				id: 'pdf-page-numberer',
				name: 'Đánh số trang PDF',
				description:
					'Thêm số trang hoặc tem vào tài liệu',
				icon: 'file-digit',
				href: '/tools/pdf-page-numberer',
				canon: true,
				produces: ['application/pdf'],
				accepts: ['.pdf'],
			},
			{
				id: 'pdf-compressor',
				name: 'Nén PDF',
				description: 'Giảm dung lượng file PDF',
				icon: 'shrink',
				href: '/tools/pdf-compressor',
				canon: true,
				produces: ['application/pdf'],
				accepts: ['.pdf'],
			},
		],
	},
	{
		id: 'print-production',
		name: 'In ấn và xuất bản',
		tools: [
			{
				id: 'imposer',
				name: 'Sắp trang in',
				description:
					'Sắp trang PDF cho sách mỏng, stapled và in nhiều trang',
				icon: 'layers',
				href: '/tools/imposer',
				canon: true,
				produces: ['application/pdf'],
				accepts: ['.pdf'],
			},
			{
				id: 'zine-imposer',
				name: 'Sắp trang Zine',
				description:
					'Sắp trang zine một tờ: mini-zine 8 trang và gấp concertina',
				icon: 'book-open',
				href: '/tools/zine-imposer',
				produces: ['application/pdf'],
				accepts: ['.pdf', 'image/*'],
				canon: true,
			},
		],
	},
	{
		id: 'dev-tools',
		name: 'Công cụ lập trình',
		tools: [
			{
				id: 'cron-builder',
				name: 'Trình tạo Cron',
				description:
					'Tạo hoặc giải mã biểu thức cron từng trường',
				icon: 'calendar-clock',
				href: '/tools/cron-builder',
				canon: true,
			},
			{
				id: 'http-status',
				name: 'Tra cứu HTTP',
				description:
					'Tìm mã trạng thái HTTP kèm mô tả',
				icon: 'server',
				href: '/tools/http-status',
				canon: true,
			},
			{
				id: 'json-formatter',
				name: 'Định dạng JSON',
				description:
					'Định dạng, nén hoặc xem cấu trúc JSON',
				icon: 'braces',
				href: '/tools/json-formatter',
				produces: ['application/json'],
				accepts: ['.json'],
				canon: true,
			},
			{
				id: 'jwt-decoder',
				name: 'Giải mã JWT',
				description:
					'Giải mã header, payload và claim của JWT',
				icon: 'key-square',
				href: '/tools/jwt-decoder',
				canon: true,
			},
			{
				id: 'meta-tag-genny',
				name: 'Trình tạo thẻ meta',
				description: 'Tạo thẻ meta HTML',
				icon: 'tag',
				href: '/tools/meta-tag-genny',
				canon: true,
			},
			{
				id: 'regex-tester',
				name: 'Kiểm tra Regex',
				description: 'Kiểm tra biểu thức chính quy',
				icon: 'regex',
				href: '/tools/regex-tester',
				canon: true,
			},
			{
				id: 'request-builder',
				name: 'Trình tạo yêu cầu HTTP',
				description: 'Tạo yêu cầu cURL hoặc HTTP',
				icon: 'terminal',
				href: '/tools/request-builder',
				canon: true,
			},
			{
				id: 'tailwind-cheatsheet',
				name: 'Tra cứu Tailwind',
				description:
					'Tài liệu tra cứu nhanh lớp Tailwind',
				icon: 'book-open',
				href: '/tools/tailwind-cheatsheet',
				canon: true,
			},
			{
				id: 'uuid-genny',
				name: 'Trình tạo UUID',
				description:
					'Tạo hàng loạt UUID v4/v7 và Nano ID',
				icon: 'fingerprint',
				href: '/tools/uuid-genny',
				canon: true,
			},
		],
	},
	{
		id: 'other-tools',
		name: 'Công cụ khác',
		tools: [
			{
				id: 'code-genny',
				name: 'Trình tạo mã vạch',
				description:
					'Tạo Data Matrix, Aztec, PDF417, Code 128, EAN-13 và nhiều loại',
				icon: 'barcode',
				href: '/tools/code-genny',
				produces: ['image/png', 'application/zip'],
				canon: true,
				expands: true,
			},
			{
				id: 'decoder',
				name: 'Giải mã mật mã',
				description:
					'Giải mã thủ công hoặc tự nhận diện mật mã cổ điển',
				icon: 'key-round',
				href: '/tools/decoder',
				canon: true,
			},
			{
				id: 'password-genny',
				name: 'Trình tạo mật khẩu',
				description:
					'Tạo mật khẩu mạnh hoặc cụm từ bí mật',
				icon: 'key-square',
				href: '/tools/password-genny',
				canon: true,
			},
			{
				id: 'qr-genny',
				name: 'Trình tạo mã QR',
				description:
					'Tạo mã QR tùy chỉnh màu sắc, hình dạng và logo',
				icon: 'qr-code',
				href: '/tools/qr-genny',
				canon: true,
				expands: true,
				produces: [
					'image/png',
					'image/svg+xml',
					'application/zip',
				],
			},
			{
				id: 'markdown-writer',
				name: 'Sổ nháp văn bản',
				description:
					'Soạn thảo và xử lý văn bản',
				icon: 'pen-line',
				href: '/tools/markdown-writer',
				canon: true,
				produces: ['text/plain'],
				accepts: TEXT_ACCEPT,
			},
		],
	},
	{
		id: 'calculators',
		name: 'Máy tính',
		tools: [
			{
				id: 'algebra-calc',
				name: 'Máy tính đại số',
				description:
					'Rút gọn, phân tích, giải và tính đạo hàm',
				icon: 'variable',
				href: '/tools/algebra-calc',
				canon: true,
			},
			{
				id: 'base-converter',
				name: 'Chuyển đổi cơ số',
				description:
					'Chuyển đổi thập phân, hex, nhị phân và bát phân',
				icon: 'binary',
				href: '/tools/base-converter',
				canon: true,
			},
			{
				id: 'encoder',
				name: 'Công cụ mã hóa',
				description:
					'Mã hóa Base64, URL và tạo mã băm',
				icon: 'file-code',
				href: '/tools/encoder',
				canon: true,
			},
			{
				id: 'graph-calc',
				name: 'Máy tính đồ thị',
				description:
					'Vẽ và trực quan hàm toán học',
				icon: 'line-chart',
				href: '/tools/graph-calc',
				canon: true,
				expands: true,
			},
			{
				id: 'sci-calc',
				name: 'Máy tính khoa học',
				description:
					'Máy tính khoa học đầy đủ kèm lịch sử',
				icon: 'calculator',
				href: '/tools/sci-calc',
				canon: true,
			},
			{
				id: 'time-calc',
				name: 'Máy tính thời gian',
				description:
					'Dấu thời gian Unix, phép tính ngày và đổi múi giờ',
				icon: 'clock',
				href: '/tools/time-calc',
				canon: true,
			},
			{
				id: 'unit-converter',
				name: 'Chuyển đổi đơn vị',
				description:
					'Chuyển đổi chiều dài, khối lượng, dữ liệu và hơn nữa',
				icon: 'scale',
				href: '/tools/unit-converter',
				canon: true,
			},
		],
	},
	{
		id: 'turbo-nerd',
		name: 'Công cụ chuyên sâu',
		tools: [
			{
				id: 'shavian-transliterator',
				name: 'Chuyển chữ Shavian',
				description:
					'Chuyển văn bản tiếng Anh sang chữ Shavian',
				icon: 'languages',
				href: '/tools/shavian-transliterator',
				produces: ['image/png'],
				canon: true,
			},
			{
				id: 'morse-code',
				name: 'Mã Morse',
				description:
					'Mã hóa, giải mã và phát mã Morse',
				icon: 'radio',
				href: '/tools/morse-code',
				produces: ['text/plain'],
				canon: true,
			},
			{
				id: 'braille-converter',
				name: 'Chuyển đổi chữ Braille',
				description: 'Chuyển văn bản thành ô chữ Braille',
				icon: 'grip-vertical',
				href: '/tools/braille-converter',
				produces: ['text/plain'],
				canon: true,
			},
			{
				id: 'ipa-transcriber',
				name: 'Phiên âm IPA',
				description: 'Phiên âm tiếng Anh sang IPA',
				icon: 'ear',
				href: '/tools/ipa-transcriber',
				produces: ['text/plain'],
				canon: true,
			},
			{
				id: 'nato-phonetic',
				name: 'Bảng phiên âm NATO',
				description:
					'Chuyển văn bản sang bảng phiên âm NATO hoặc DIN-5009',
				icon: 'radio-tower',
				href: '/tools/nato-phonetic',
				produces: ['text/plain'],
				canon: true,
			},
			{
				id: 'recipe-table',
				name: 'Bảng công thức',
				description:
					'Chuyển công thức nấu ăn thành bảng chi tiết',
				icon: 'chef-hat',
				href: '/tools/recipe-table',
				canon: true,
				expands: true,
			},
		],
	},
	{
		id: 'experiments',
		name: 'Thử nghiệm',
		tools: [
			{
				id: 'stupid-units',
				name: 'Đơn vị vui',
				description:
					'Chuyển đổi giữa chuối, Wales và Warhol',
				icon: 'banana',
				href: '/tools/stupid-units',
				canon: true,
			},
			{
				id: 'rhyme-finder',
				name: 'Tìm từ vần',
				description: 'Tìm từ tiếng Anh có vần giống nhau',
				icon: 'ear',
				href: '/tools/rhyme-finder',
				canon: true,
			},
		],
	},
];

const EXPERIMENTS_ID = 'experiments';

export const experimentsCategory = toolCategories.find(
	(category) => category.id === EXPERIMENTS_ID,
)!;

// experiments excluded from home
export const homeCategories = toolCategories.filter(
	(category) => category !== experimentsCategory,
);

export const allTools = toolCategories.flatMap((category) => category.tools);

const featuredToolIds = [
	'substrata',
	'qr-genny',
	'auto-subtitle',
	'background-remover',
];
export const featuredTools = featuredToolIds
	.map((id) => allTools.find((tool) => tool.id === id))
	.filter((tool): tool is Tool => tool !== undefined);

const workflowsEntry: Tool = {
	id: 'workflows',
	name: 'Quy trình',
	description: 'Kết hợp nhiều công cụ thành quy trình',
	icon: 'workflow',
	href: '/workflows',
	route: 'workflows',
	highlight: true,
};

const experimentsEntry: Tool = {
	id: 'experiments',
	name: 'Thử nghiệm',
	description: 'Các bản thử công cụ chưa hoàn thiện',
	icon: 'flask-conical',
	href: '/experiments',
	route: 'experiments',
};

export interface Suite {
	tool: Tool;
	route: string;
	tagline: string;
	word: string;
	features: string[];
}

export const suites: Suite[] = [
	{
		id: 'substrata',
		tagline: 'trình chỉnh sửa ảnh của HACK.vn',
		word: 'Chỉnh sửa ảnh',
		features: ['Lớp', 'Mặt nạ', 'Cắt', 'Văn bản'],
	},
	{
		id: 'errata',
		tagline: 'trình chỉnh sửa tài liệu của HACK.vn',
		word: 'Chỉnh sửa PDF',
		features: ['Che thông tin', 'Biểu mẫu', 'Ký', 'Sắp trang'],
	},
].flatMap(({ id, ...rest }) => {
	const tool = allTools.find((t) => t.id === id);
	return tool?.route ? [{ tool, route: tool.route, ...rest }] : [];
});

export const homeFeatured: Tool[] = [
	...featuredTools.filter((tool) => tool.highlight),
	workflowsEntry,
	experimentsEntry,
	...featuredTools.filter((tool) => !tool.highlight),
];

export function getToolById(id: string): Tool | undefined {
	return allTools.find((tool) => tool.id === id);
}

export function getCategoryByToolId(id: string): ToolCategory | undefined {
	return toolCategories.find((category) =>
		category.tools.some((tool) => tool.id === id),
	);
}
