import Component from '@glimmer/component';
import { tracked } from '@glimmer/tracking';
import { fn } from '@ember/helper';
import { modifier } from 'ember-modifier';
import { eq } from 'ember-truth-helpers';
import CanonHeading from 'hackvncanon/components/canon-heading';
import CanonTooltip from 'hackvncanon/components/canon-tooltip';
import StampPanel, {
	CompressPanel,
	ImposePanel,
	RedactPanel,
} from 'hack-vn/components/errata/box-mode';
import Organise from 'hack-vn/components/errata/organise';
import CommentPanel from 'hack-vn/components/errata/comment-mode';
import FormPanel from 'hack-vn/components/errata/form-mode';
import PageSizePanel from 'hack-vn/components/errata/page-size-panel';
import {
	InsertPanel,
	RotatePanel,
} from 'hack-vn/components/errata/page-strips';
import ToolPanel from 'hack-vn/components/errata/tool-panel';
import { PanelHeader } from 'hack-vn/components/substrata/editor/cells';
import { MenuCard } from 'hack-vn/components/substrata/editor/floating-card';
import { cropFromDisplayed } from 'hack-vn/lib/errata/doc-model';
import { exportCurrent } from 'hack-vn/lib/errata/export-file';
import { cropPage } from 'hack-vn/lib/errata/page-ops';
import { store } from 'hack-vn/lib/errata/store';
import {
	boxMode,
	closeMode,
	cropDraft,
	modal,
	setMode,
	toolbox,
	type BoxMode,
} from 'hack-vn/lib/errata/ui';
import { inserts } from 'hack-vn/components/errata/write/insert-menu';
import { startMarkup } from 'hack-vn/lib/errata/write/markup';
import {
	continueAsPdf,
	exportWrite,
} from 'hack-vn/lib/errata/write/session';
import { writeStore } from 'hack-vn/lib/errata/write/store';
import { showTab, writePanel } from 'hack-vn/lib/errata/write/view';
import { allTools } from 'hack-vn/lib/tools';
import { TrackedExternal } from 'hack-vn/lib/tracked-external';

type BoxTool = 'fill-sign' | 'export' | BoxMode;

const STAMP_MODES = ['page-numbers', 'watermark', 'stamp'] as const;

interface BoxCell {
	label: string;
	icon: string;
	description: string;
	tool: BoxTool;
}

function fromRegistry(id: string): string {
	return allTools.find((t) => t.id === id)?.description ?? '';
}

const BOX_GROUPS: { heading: string; cells: BoxCell[] }[] = [
	{
		heading: 'Trang',
		cells: [
			{
				label: 'Sắp xếp trang',
				icon: 'layout-grid',
				description: fromRegistry('pdf-organiser'),
				tool: 'organise',
			},
			{
				label: 'Kích thước trang',
				icon: 'scaling',
				description: 'Thay đổi kích thước, cắt và co giãn trang',
				tool: 'page-size',
			},
			{
				label: 'Xoay',
				icon: 'rotate-cw',
				description: fromRegistry('pdf-rotate-crop'),
				tool: 'rotate',
			},
			{
				label: 'Cắt',
				icon: 'crop',
				description:
					'Kéo để chọn vùng cần cắt',
				tool: 'crop',
			},
			{
				label: 'Chèn trang',
				icon: 'file-plus',
				description: 'Thêm một hoặc nhiều trang trắng',
				tool: 'insert',
			},
			{
				label: 'Số trang',
				icon: 'hash',
				description: fromRegistry('pdf-page-numberer'),
				tool: 'page-numbers',
			},
		],
	},
	{
		heading: 'Chuẩn bị',
		cells: [
			{
				label: 'Thiết lập biểu mẫu',
				icon: 'text-cursor-input',
				description:
					'Thêm các trường tương tác như hộp kiểm',
				tool: 'form',
			},
			{
				label: 'Điền và ký',
				icon: 'signature',
				description:
					'Vẽ hoặc tải chữ ký lên rồi chèn vào tài liệu',
				tool: 'fill-sign',
			},
			{
				label: 'Con dấu',
				icon: 'stamp',
				description:
					'Chèn chữ hoặc hình ảnh làm dấu lên tài liệu',
				tool: 'stamp',
			},
			{
				label: 'Dấu chìm',
				icon: 'droplet',
				description: 'Thêm dấu chìm vào tài liệu',
				tool: 'watermark',
			},
			{
				label: 'Che nội dung',
				icon: 'eye-off',
				description: 'Xóa hẳn nội dung khỏi tài liệu',
				tool: 'redact',
			},
		],
	},
	{
		heading: 'Rà soát',
		cells: [
			{
				label: 'Nhận xét',
				icon: 'message-square',
				description: 'Thêm ghi chú có thể xem trong trình đọc PDF',
				tool: 'comment',
			},
			{
				label: 'Kiểm tra trước khi xuất',
				icon: 'list-checks',
				description: fromRegistry('pdf-preflight'),
				tool: 'preflight',
			},
			{
				label: 'Nén',
				icon: 'archive',
				description: fromRegistry('pdf-compressor'),
				tool: 'compress',
			},
		],
	},
	{
		heading: 'Xuất kết quả',
		cells: [
			{
				label: 'Sắp trang in',
				icon: 'book-open',
				description: fromRegistry('imposer'),
				tool: 'impose',
			},
			{
				label: 'Xuất',
				icon: 'download',
				description: 'Tải tệp hoàn chỉnh xuống',
				tool: 'export',
			},
		],
	},
];

const WRITE_TOOLS = new Set<BoxTool>([
	'page-size',
	'insert',
	'page-numbers',
	'fill-sign',
	'stamp',
	'watermark',
	'comment',
	'export',
]);

const WRITE_TEXT: Partial<Record<BoxTool, string>> = {
	'page-size': 'Chọn khổ giấy và hướng giấy',
	insert: 'Chèn trang mới tại vị trí con trỏ',
};

const WRITE_GROUPS = [
	...BOX_GROUPS.map((g) => ({
		heading: g.heading,
		cells: g.cells
			.filter((c) => WRITE_TOOLS.has(c.tool))
			.map((c) => ({
				...c,
				description:
					WRITE_TEXT[c.tool] ?? c.description,
			})),
	})).filter((g) => g.cells.length),
	{
		heading: 'Dưới dạng PDF',
		cells: BOX_GROUPS.flatMap((g) =>
			g.cells.filter((c) => !WRITE_TOOLS.has(c.tool)),
		),
	},
];

let session = writeStore.session();
writeStore.subscribe(() => {
	const now = writeStore.session();
	if (now !== session && boxMode.get() === 'as-pdf') closeMode();
	session = now;
});

export default class Toolbox extends Component<{
	Args: { phone: boolean; write?: boolean };
}> {
	@tracked pending: BoxMode | null = null;
	@tracked busy = false;
	@tracked failed = false;

	boxOpen = new TrackedExternal(toolbox.subscribe, toolbox.get);
	mode = new TrackedExternal(boxMode.subscribe, boxMode.get);
	draft = new TrackedExternal(cropDraft.subscribe, cropDraft.get);

	cropHint = 'Kéo để chọn vùng cần cắt';
	asPdfHint = 'Văn bản sẽ không thể chỉnh sửa nữa';

	get groups() {
		return this.args.write ? WRITE_GROUPS : BOX_GROUPS;
	}

	willDestroy() {
		super.willDestroy();
		this.boxOpen.unsubscribe();
		this.mode.unsubscribe();
		this.draft.unsubscribe();
		toolbox.set(false);
		closeMode();
	}

	closeBox = () => toolbox.set(false);

	applyCrop = () => {
		const draft = cropDraft.get();
		const page = store
			.getSnapshot()
			?.pages.find((p) => p.id === draft?.pageId);
		const crop =
			page && draft && cropFromDisplayed(page, draft.rect);
		if (page && crop) cropPage(page.id, crop);
		closeMode();
	};

	outsideClose = modifier((sheet: HTMLElement, [open]: [boolean]) => {
		if (!open) return;
		const onDown = (event: PointerEvent) => {
			const target = event.target as HTMLElement;
			if (
				sheet.contains(target) ||
				target.closest('[data-toolbox]')
			)
				return;
			toolbox.set(false);
		};
		document.addEventListener('pointerdown', onDown);
		return () =>
			document.removeEventListener('pointerdown', onDown);
	});

	run = (tool: BoxTool) => {
		toolbox.set(false);
		if (this.args.write) return this.runWrite(tool);
		if (tool === 'fill-sign') modal.set('signature');
		else if (tool === 'export') void exportCurrent();
		else setMode(tool);
	};

	runWrite(tool: BoxTool) {
		writePanel.set(null);
		if (tool === 'export') void exportWrite();
		else if (tool === 'page-size') {
			if (!showTab('paper')) writePanel.set('setup');
		} else if (tool === 'insert') inserts.pageBreak();
		else if (tool === 'page-numbers') inserts.numbers();
		else if (tool === 'fill-sign') {
			startMarkup();
			modal.set('signature');
		} else if (WRITE_TOOLS.has(tool)) {
			startMarkup();
			setMode(tool);
		} else {
			this.pending = tool;
			this.failed = false;
			setMode('as-pdf');
		}
	}

	asPdf = async () => {
		const tool = this.pending;
		this.busy = true;
		const ok = await continueAsPdf(
			() => boxMode.get() !== 'as-pdf',
		).catch(() => false);
		this.busy = false;
		this.failed = !ok;
		if (ok) setMode(tool);
	};

	<template>
		{{#if (eq this.mode.current "organise")}}
			<Organise />
		{{/if}}
		<section
			class="err-sheet
				{{if this.boxOpen.current 'is-open'}}
				{{if @phone 'is-phone'}}"
			aria-label="Hộp công cụ"
			inert={{unless this.boxOpen.current true}}
			{{this.outsideClose this.boxOpen.current}}
		>
			<PanelHeader
				@title="Hộp công cụ"
				@onClose={{this.closeBox}}
			/>
			<div class="err-sheet-body">
				{{#each this.groups key="heading" as |g|}}
					<div class="err-sheet-group">
						<CanonHeading
							@text={{g.heading}}
						/>
						<div class="err-sheet-grid">
							{{#each
								g.cells
								key="label"
								as |c|
							}}
								<CanonTooltip
									@text={{c.description}}
									as |t|
								>
									<MenuCard
										@title={{c.label}}
										@icon={{c.icon}}
										@onClick={{fn
											this.run
											c.tool
										}}
										{{t.trigger}}
									/>
								</CanonTooltip>
							{{/each}}
						</div>
					</div>
				{{/each}}
			</div>
		</section>

		<div class="err-modes">
			<ToolPanel
				@open={{eq this.mode.current "crop"}}
				@mode="crop"
				@icon="crop"
				@label="Cắt"
				@onCancel={{closeMode}}
				@onApply={{this.applyCrop}}
				@canApply={{if this.draft.current true false}}
			>
				<:status>
					<span
						class="err-mode-tag"
					>{{this.cropHint}}</span>
				</:status>
			</ToolPanel>
			<ToolPanel
				@open={{eq this.mode.current "as-pdf"}}
				@mode="as-pdf"
				@label="Tiếp tục dưới dạng PDF"
				@onCancel={{closeMode}}
				@onApply={{this.asPdf}}
				@applyLabel="Tiếp tục"
				@busy={{this.busy}}
				@failed={{this.failed}}
			>
				<:status>
					<span
						class="err-mode-tag"
					>{{this.asPdfHint}}</span>
				</:status>
			</ToolPanel>
			{{#each STAMP_MODES as |m|}}
				<StampPanel
					@mode={{m}}
					@open={{eq this.mode.current m}}
				/>
			{{/each}}
			<CompressPanel
				@open={{eq this.mode.current "compress"}}
			/>
			<ImposePanel @open={{eq this.mode.current "impose"}} />
			<RedactPanel @open={{eq this.mode.current "redact"}} />
			<FormPanel @open={{eq this.mode.current "form"}} />
			<CommentPanel
				@open={{eq this.mode.current "comment"}}
			/>
			<PageSizePanel
				@open={{eq this.mode.current "page-size"}}
			/>
			<RotatePanel @open={{eq this.mode.current "rotate"}} />
			<InsertPanel @open={{eq this.mode.current "insert"}} />
		</div>
	</template>
}

