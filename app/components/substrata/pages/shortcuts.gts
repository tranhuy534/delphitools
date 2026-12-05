import type { TOC } from '@ember/component/template-only';
import CanonHeading from 'hackvncanon/components/canon-heading';
import { EDITOR_TOOLS } from 'hack-vn/components/substrata/editor/tools';

interface Row {
	keys: string;
	action: string;
}

const SUB_TOOL_TITLES: Record<string, string> = {
	move: 'Di chuyển',
	crop: 'Cắt ảnh',
	select: 'Chọn vùng',
	lasso: 'Vẽ tự do',
	wand: 'Đũa thần',
	text: 'Văn bản',
	primitives: 'Hình cơ bản',
	pieces: 'Hình dạng',
	brush: 'Cọ vẽ',
	pencil: 'Bút chì',
};

const title = (id: string) =>
	SUB_TOOL_TITLES[id] ??
	id.charAt(0).toUpperCase() + id.slice(1);

const TOOL_ROWS: Row[] = EDITOR_TOOLS.flatMap((tool) =>
	Object.entries(tool.keys).map(([key, [, sub]]) => ({
		keys: key.toUpperCase(),
		action: title(sub),
	})),
);

const GROUPS: { title: string; rows: Row[] }[] = [
	{ title: 'Công cụ', rows: TOOL_ROWS },
	{
		title: 'Chỉnh sửa',
		rows: [
			{ keys: '⌘Z', action: 'Hoàn tác' },
			{ keys: '⇧⌘Z / Ctrl+Y', action: 'Làm lại' },
			{ keys: '⌘A', action: 'Chọn tất cả' },
			{ keys: '⌘D', action: 'Nhân bản' },
			{ keys: '⌘G', action: 'Nhóm' },
			{ keys: '⇧⌘G', action: 'Tách nhóm' },
			{ keys: '⌘]', action: 'Đưa lên một lớp' },
			{ keys: '⌘[', action: 'Đưa xuống một lớp' },
			{ keys: '⇧⌘]', action: 'Đưa lên trên cùng' },
			{ keys: '⇧⌘[', action: 'Đưa xuống dưới cùng' },
			{ keys: '⌫', action: 'Xóa vùng chọn' },
			{ keys: '← ↑ → ↓', action: 'Dịch vùng chọn (⇧ ×10)' },
			{ keys: '⏎', action: 'Tách vùng chọn điểm ảnh' },
			{ keys: 'Esc', action: 'Bỏ chọn / thoát cắt ảnh' },
		],
	},
	{
		title: 'Dự án',
		rows: [
			{ keys: '⌘S', action: 'Lưu' },
			{ keys: '⇧⌘S', action: 'Lưu bản sao' },
			{ keys: '⌘O', action: 'Mở' },
			{ keys: '⌘I', action: 'Nhập ảnh' },
			{ keys: '⌘E', action: 'Xuất tệp' },
		],
	},
	{
		title: 'Hiển thị',
		rows: [
			{ keys: '⌘0', action: 'Vừa khung' },
			{ keys: '⌘1', action: 'Thu phóng 100%' },
			{ keys: 'Phím cách + kéo', action: 'Di chuyển khung nhìn' },
			{ keys: 'Cuộn', action: 'Di chuyển khung nhìn' },
			{ keys: '⌘ + cuộn / chụm', action: 'Thu phóng' },
			{
				keys: 'Hai ngón tay (cảm ứng)',
				action: 'Di chuyển + chụm để thu phóng',
			},
		],
	},
];

const Shortcuts: TOC<object> = <template>
	{{#each GROUPS key="title" as |group|}}
		<CanonHeading @text={{group.title}} />
		{{#each group.rows key="@index" as |row|}}
			<div class="sub-pg-key-row">
				<span>{{row.action}}</span>
				<kbd>{{row.keys}}</kbd>
			</div>
		{{/each}}
	{{/each}}
</template>;

export default Shortcuts;

