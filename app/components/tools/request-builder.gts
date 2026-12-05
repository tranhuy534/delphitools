import Component from '@glimmer/component';
import { tracked } from '@glimmer/tracking';
import type Owner from '@ember/owner';
import CanonCanvas from 'hackvncanon/components/canon-canvas';
import CanonCodeBlock from 'hackvncanon/components/canon-code-block';
import CanonHeading from 'hackvncanon/components/canon-heading';
import CanonRows from 'hackvncanon/components/canon-rows';
import CanonSegmented from 'hackvncanon/components/canon-segmented';
import CanonSplit from 'hackvncanon/components/canon-split';
import CanonTextArea from 'hackvncanon/components/canon-text-area';
import CanonTextCell from 'hackvncanon/components/canon-text-cell';
import CanonValueLine from 'hackvncanon/components/canon-value-line';
import {
	METHODS,
	fullUrl,
	toCurl,
	toHttp,
	type RequestSpec,
} from 'hack-vn/lib/request-builder';
import Pairs, {
	PairRow,
} from 'hack-vn/components/tools/request-builder/pairs';
import Picture from 'hack-vn/components/tools/request-builder/picture';
import './request-builder/request-builder.css';

const methods = [...METHODS];

export default class RequestBuilderTool extends Component {
	@tracked method = 0;
	@tracked url = '';
	@tracked params: PairRow[] = [];
	@tracked headers: PairRow[] = [];
	@tracked body = '';

	constructor(owner: Owner, args: object) {
		super(owner, args);
		if (
			new URLSearchParams(window.location.search).get(
				'reqSample',
			)
		) {
			this.method = methods.indexOf('POST');
			this.url = 'https://api.example.com/v1/notes?draft=1';
			this.params = [new PairRow('tag', 'work & play')];
			this.headers = [
				new PairRow('Content-Type', 'application/json'),
				new PairRow('Accept', 'application/json'),
				new PairRow('Authorization', 'Bearer 3f9a0c…'),
			];
			this.body =
				'{\n  "title": "Standup",\n  "pinned": true\n}';
		}
	}

	get spec(): RequestSpec {
		const pairs = (rows: PairRow[]) =>
			rows.map((row) => ({ key: row.key, value: row.value }));
		return {
			method: methods[this.method] ?? 'GET',
			url: this.url,
			params: pairs(this.params),
			headers: pairs(this.headers),
			body: this.body,
		};
	}

	get target() {
		return fullUrl(this.spec) || null;
	}

	get curl() {
		return toCurl(this.spec);
	}

	get http() {
		return toHttp(this.spec);
	}

	setMethod = (index: number) => {
		this.method = index;
	};

	setUrl = (value: string) => {
		this.url = value;
	};

	setParams = (rows: PairRow[]) => {
		this.params = rows;
	};

	setHeaders = (rows: PairRow[]) => {
		this.headers = rows;
	};

	setBody = (value: string) => {
		this.body = value;
	};

	<template>
		<CanonSplit class="request-builder">
			<:banner>
				<CanonCanvas
					@fitting={{true}}
					@animated={{true}}
				>
					<Picture @message={{this.http}} />
				</CanonCanvas>
			</:banner>
			<:sidebar>
				<CanonRows @framed={{true}}>
					<CanonHeading @text="Phương thức" />
					<CanonSegmented
						@items={{methods}}
						@selected={{this.method}}
						@columns={{4}}
						@onChange={{this.setMethod}}
						aria-label="Phương thức"
					/>
					<CanonHeading @text="URL" />
					<CanonTextCell
						class="rq-url"
						type="url"
						autocomplete="off"
						autocapitalize="off"
						spellcheck="false"
						@value={{this.url}}
						@placeholder="https://api.example.com/path"
						@onChange={{this.setUrl}}
						aria-label="URL"
					/>
				</CanonRows>
				<CanonRows @framed={{true}}>
					<CanonHeading @text="Tham số truy vấn" />
					<Pairs
						@rows={{this.params}}
						@keyName="Tên"
						@label="Tham số truy vấn"
						@onChange={{this.setParams}}
					/>
					<CanonHeading @text="Tiêu đề HTTP" />
					<Pairs
						@rows={{this.headers}}
						@keyName="Tên tiêu đề"
						@label="Tiêu đề HTTP"
						@onChange={{this.setHeaders}}
					/>
				</CanonRows>
				<CanonRows @framed={{true}}>
					<CanonHeading @text="Nội dung" />
					<CanonTextArea
						class="rq-body"
						spellcheck="false"
						@value={{this.body}}
						@placeholder="{ }"
						@height={{140}}
						@onChange={{this.setBody}}
						aria-label="Nội dung"
					/>
				</CanonRows>
			</:sidebar>
			<:main>
				<CanonRows @framed={{true}}>
					<CanonHeading @text="URL" />
					<CanonValueLine
						class="rq-target"
						@layout="wrapping"
						@label={{this.spec.method}}
						@value={{this.target}}
					/>
				</CanonRows>
				<CanonRows @framed={{true}}>
					<CanonHeading @text="cURL" />
					<CanonCodeBlock
						class="rq-code"
						@code={{this.curl}}
					/>
				</CanonRows>
				<CanonRows @framed={{true}}>
					<CanonHeading @text="HTTP" />
					<CanonCodeBlock
						class="rq-code"
						@code={{this.http}}
					/>
				</CanonRows>
			</:main>
		</CanonSplit>
	</template>
}

