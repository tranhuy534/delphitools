// html.halloween is set by the boot script in index.html
export const isHalloween = (): boolean =>
	typeof document !== 'undefined' &&
	document.documentElement.classList.contains('halloween');
