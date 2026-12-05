import type { TOC } from '@ember/component/template-only';
import type { ComponentLike } from '@glint/template';
import BrandWordmark from 'hack-vn/components/brand-wordmark';
import './pages.css';

export const PAGE_WIDTH = 600;
export const PAGE_HEIGHT = 800;

export interface MagazineLink {
	href: string;
	label: string;
}

export interface PageSignature {
	Args: { page: MagazinePage; pages: MagazinePage[] };
}

export interface MagazinePage {
	id: string;
	name: string;
	component: ComponentLike<PageSignature>;
	links: MagazineLink[];
	description?: string;
	kicker?: string;
	shotLabels?: string[];
	listed?: boolean;
	printed?: string[];
}


const isExternal = (href: string) => /^https?:/.test(href);

export const MagazineLinkButton: TOC<{ Args: { link: MagazineLink } }> =
	<template>
		{{#if (isExternal @link.href)}}
			<a
				href={{@link.href}}
				class="dt-mag-link"
				target="_blank"
				rel="noopener noreferrer"
				data-magazine-link
			>{{@link.label}}</a>
		{{else}}
			<a
				href={{@link.href}}
				class="dt-mag-link"
				data-magazine-link
			>{{@link.label}}</a>
		{{/if}}
	</template>;

const Plate: TOC<PageSignature> = <template>
	<div class="dt-mag-plate">
		<BrandWordmark
			class="dt-mag-plate-art"
			aria-hidden="true"
		/>
		{{#each @page.printed as |line|}}
			<p class="dt-sr-only">{{line}}</p>
		{{/each}}
	</div>
</template>;

const pageNumber = (pages: MagazinePage[], page: MagazinePage) =>
	pages.indexOf(page) + 1;
const anchor = (page: MagazinePage) => ({
	href: `#${page.id}`,
	label: page.name,
});
const listed = (pages: MagazinePage[]) => pages.filter((page) => page.listed);

const Contents: TOC<PageSignature> = <template>
	<div class="dt-mag-contents">
		<h2 class="dt-mag-title">Contents</h2>
		<ol class="dt-mag-toc">
			{{#each (listed @pages) as |entry|}}
				<li>
					<span
						class="dt-mag-toc-num"
					>{{pageNumber @pages entry}}</span>
					<MagazineLinkButton
						@link={{anchor entry}}
					/>
				</li>
			{{/each}}
		</ol>
		<section class="dt-mag-editorial">
			<BrandWordmark
				class="dt-mag-editor"
				aria-hidden="true"
			/>
			<h3 class="dt-mag-kicker">From the editor</h3>
			<p class="dt-mag-letter">HACK.vn MAGAZINE's readers like
				to stay on the leading edge of technology and to
				try things for themselves. We think this issue
				offers extraordinary opportunities for you to
				discover some of the most exciting developments
				at the forefront of independent digital
				toolcrafting. The new Substrata Image Editor for
				Apple's iOS platform is a tool that will
				rekindle your love to create on the go. We would
				love to know what you think, and hope you enjoy
				this and the many new changes in HACK.vn 2.3
				and HACK.vn for iOS 2.0.</p>
		</section>
	</div>
</template>;

const Shots: TOC<PageSignature> = <template>
	<div class="dt-mag-product">
		{{#if @page.kicker}}
			<p class="dt-mag-kicker">{{@page.kicker}}</p>
		{{/if}}
		<div class="dt-mag-shots">
			{{#each @page.shotLabels as |shot|}}
				<BrandWordmark
					@label={{shot}}
					class="dt-mag-shot"
					aria-hidden="true"
				/>
			{{/each}}
		</div>
		{{#if @page.description}}
			<p class="dt-mag-description">{{@page.description}}</p>
		{{/if}}
	</div>
</template>;

type Ad = { copy: string } | { printed: string; href?: string };

const ADS: Ad[] = [
	{
		printed: 'ACCEPT GARBAJCAM INTO YOUR HEART AND WIN A FREE XBOX. CLICK HERE',
	},
	{
		printed: "GOOBLIN ARTS. i'm more green than CAM",
	},
	{
		printed: 'SAKEOZO',
		href: '/',
	},
	{
		copy: 'IN SEARCH OF UFO REPAIR, Gleep 293 Monoloader, contact ALIEN HACKVN',
	},
	{
		printed: 'this is a picture of miss mimi she is very little and very loud sometimes',
	},
];

const isArt = (ad: Ad): ad is Extract<Ad, { printed: string }> =>
	'printed' in ad;

const Classifieds: TOC<PageSignature> = <template>
	<div class="dt-mag-product">
		<h2 class="dt-mag-title">{{@page.name}}</h2>
		<div class="dt-mag-ads">
			{{#each ADS as |ad|}}
				{{#if (isArt ad)}}
					{{#if ad.href}}
						<a
							href={{ad.href}}
							class="dt-mag-ad dt-mag-ad-art"
							data-magazine-link
						>
							<BrandWordmark
								class="dt-mag-ad-art-img"
								aria-hidden="true"
							/>
							<span
								class="dt-sr-only"
							>{{ad.printed}}</span>
						</a>
					{{else}}
						<div
							class="dt-mag-ad dt-mag-ad-art"
						>
							<BrandWordmark
								class="dt-mag-ad-art-img"
								aria-hidden="true"
							/>
							<p
								class="dt-sr-only"
							>{{ad.printed}}</p>
						</div>
					{{/if}}
				{{else}}
					<p
						class="dt-mag-ad dt-mag-ad-alien"
					>{{ad.copy}}</p>
				{{/if}}
			{{/each}}
		</div>
	</div>
</template>;

const BackCover: TOC<PageSignature> = <template>
	<div class="dt-mag-back">
		<p class="dt-mag-masthead">HACK.vn MAGAZINE</p>
		<BrandWordmark
			class="dt-mag-barcode"
			aria-hidden="true"
		/>
	</div>
</template>;

export const MAGAZINE_PAGES: MagazinePage[] = [
	{
		id: 'cover',
		name: 'HACK.vn ELSEWHERE',
		component: Plate,
		printed: ['HACK.vn MAGAZINE', 'THE MULTIPLATFORM FRONTIER'],
		links: [],
	},
	{
		id: 'android-ad',
		name: 'HACK.vn for Android',
		component: Plate,
		printed: [
			'NOW YOU CAN EXTEND THE BLESSINGS OF HACK.vn TO LESS PRIVILEGED PLATFORMS.',
			'HACK.vn FOR ANDROID. COMING CHRISTMAS 2026.',
		],
		links: [],
	},
	{ id: 'contents', name: 'Contents', component: Contents, links: [] },
	{
		id: 'substrata-ios',
		name: 'Substrata for iOS',
		component: Plate,
		printed: [
			'FREETONE by Stuart Semple',
			'Now your Substrata Image Editing Suite can display beautiful, free colours.',
			'All FREETONE swatches are graciously provided by Stuart Semple and are free to use within Substrata.',
		],
		listed: true,
		links: [],
	},
	{
		id: 'substrata-ios-feature',
		name: 'Substrata for iOS',
		component: Plate,
		printed: [
			"AND YOU THOUGHT YOU COULDN'T GET DIGITAL PAINT THAT'S THIS REALISTIC.",
			"Yes, the above is NOT prerendered. It's not a photo. It's not some expensive fluid simulation system rendered on a Silicon Graphics compute farm.",
			'This is realtime rendered digital paint, in Substrata for iOS.',
			"Based on the work of Kubelka, Munk, Chu, Baxter and Liu, HACK.vn is proud to offer full realtime fluid paint simulation with a world's first - multicoloured brushes. Yes, you heard right - dip your brushes in oil paint, watercolours, acrylic, gouache and ink just how you would in real life, just without the mess. Layer paint on top of paint with the world's most realistic impasto simulation, all completely free and open-source. No expensive specialty programs, no complex user interfaces, just you and your art.",
			"Substrata matches Rebelle and Procreate in performance and beats them on price: Because it's free.",
		],
		links: [],
	},
	{
		id: 'android',
		name: 'HACK.vn for Android',
		component: Plate,
		listed: true,
		links: [],
	},
	{
		id: 'android-2',
		name: 'HACK.vn for Android',
		component: Plate,
		printed: ['XMAS 2026', 'NOW STOP BOTHERING ME'],
		links: [],
	},
	{
		id: 'mac',
		name: 'HACK.vn for Macintosh',
		kicker: 'A SNEAK PEEK AT HACK.vn FOR MACINTOSH COMPUTERS',
		component: Shots,
		shotLabels: ['HACK.vn', 'HACK.vn'],
		listed: true,
		links: [],
	},
	{
		id: 'classifieds',
		name: 'Classifieds',
		component: Classifieds,
		links: [],
	},
	{
		id: 'back-cover',
		name: 'Back cover',
		component: BackCover,
		links: [],
	},
];

export function pageIndex(id: string | undefined): number {
	return Math.max(
		0,
		MAGAZINE_PAGES.findIndex((page) => page.id === id),
	);
}
