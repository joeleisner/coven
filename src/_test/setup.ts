import { Window } from 'happy-dom';

const window = new Window();

const globals = [
	'document',
	'window',
	'HTMLElement',
	'HTMLTemplateElement',
	'customElements',
	'MutationObserver',
	'IntersectionObserver',
	'ResizeObserver',
	'Event',
	'CustomEvent',
	'Node',
	'NodeList',
	'ShadowRoot',
	'DocumentFragment',
	'Element',
] as const;

for (const name of globals) {
	(globalThis as any)[name] ??= (window as any)[name];
}

export { test } from 'vitest';
