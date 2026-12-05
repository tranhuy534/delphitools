import { cached } from '@glimmer/tracking';
import { findLayer } from 'hack-vn/lib/substrata/layer-tree';
import { getSnapshot, subscribe } from 'hack-vn/lib/substrata/doc-store';
import {
	getActiveLayerId,
	subscribeSelection,
} from 'hack-vn/lib/substrata/selection';
import type { Layer } from 'hack-vn/lib/substrata/doc-model';
import { TrackedExternal } from 'hack-vn/lib/tracked-external';

export class ActiveLayer {
	#doc = new TrackedExternal(subscribe, getSnapshot);
	#active = new TrackedExternal(subscribeSelection, getActiveLayerId);

	get doc() {
		return this.#doc.current;
	}

	@cached
	get layer(): Layer | null {
		const doc = this.#doc.current;
		const id = this.#active.current;
		return doc && id ? findLayer(doc.layers, id) : null;
	}

	teardown = () => {
		this.#doc.unsubscribe();
		this.#active.unsubscribe();
	};
}
