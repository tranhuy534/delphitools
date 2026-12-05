import { createHistoryStore } from 'hack-vn/lib/history-store';
import type { SubstrataDoc } from './doc-model';

export const {
	getSnapshot,
	subscribe,
	setDoc,
	update,
	isGestureActive,
	beginTransient,
	updateTransient,
	rollbackTransient,
	commitTransient,
	canUndo,
	canRedo,
	undo,
	redo,
} = createHistoryStore<SubstrataDoc>();
