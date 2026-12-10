/**
 * @module
 * {@link $shdw} — shadow root attachment with automatic `[part]` tracking
 * and `exportparts` propagation. The hex counterpart to the bare
 * `charms.$shdw`; auto-bewitches the element.
 */
import { $shdw as $shdwCharm } from '../charms/$shdw.ts';
import { $bewitch } from './$bewitch.ts';
import { $template } from './$template.ts';
import { $mut } from './$mut.ts';
import { grimoire, type GrimoireElement } from '../grimoire.ts';

/**
 * Direct access to $shdw's grimoire slot. Identifies the per-element state
 * bucket used internally by {@link $shdw}.
 * @advanced
 */
export const $SHDW_GRIMOIRE_SYMBOL = Symbol('$shdw');

type $ShdwGrimoire = {
	parts?: Set<string>;
};

function collectParts(root: ParentNode, into: Set<string>): void {
	for (const node of root.querySelectorAll('[part]')) {
		const raw = node.getAttribute('part') ?? '';
		for (const token of raw.split(/\s+/)) {
			if (token) into.add(token);
		}
	}
}

/**
 * Attaches a shadow root to the element (idempotent), populates it
 * with the given HTML, and tracks every [part] attribute value inside
 * so the parts set can be inspected via $shdw.parts(element). New
 * children with [part] added later are tracked automatically through
 * an internal $mut subscription on the shadow root. Declarative
 * shadow roots left un-promoted by non-streaming HTML parsing (see
 * `charms.$shdw`) are promoted automatically, including closed-mode
 * ones.
 *
 * @param component - The element to attach the shadow root to.
 * @param html - Optional HTML to populate the shadow with.
 * @returns The shadow root.
 *
 * @see {@link $template}
 *
 * @example
 * ```ts
 * import { Familiar } from '@joeleisner/coven';
 * import { $shdw } from '@joeleisner/coven/hexes';
 *
 * class MyEl extends Familiar {
 * 	setup() {
 * 		$shdw(this, `<button part="btn">click</button>`);
 * 	}
 * }
 * ```
 */
export function $shdw(component: Element, html?: HTMLTemplateElement | string): ShadowRoot {
	$bewitch(component);

	if (typeof html === 'string') html = $template(component, html);

	const store = grimoire<$ShdwGrimoire>(component as GrimoireElement, $SHDW_GRIMOIRE_SYMBOL);
	const firstCall = store.parts === undefined;
	store.parts ??= new Set();

	const shadowRoot = $shdwCharm(component, html);

	collectParts(shadowRoot, store.parts);

	if (firstCall) {
		// Stay in sync with late-added [part] values inside the shadow.
		$mut(shadowRoot, {
			type: 'childList',
			subtree: true,
			callback: () => {
				collectParts(shadowRoot, store.parts!);
				propagate(component);
			},
		});

		queueMicrotask(() => propagate(component));
	}

	return shadowRoot;
}

/**
 * Returns the readonly set of tracked [part] values.
 *
 * @param element - The host element.
 * @returns The set of tracked parts, or undefined if $shdw has not run on this element.
 */
$shdw.parts = (element: Element): ReadonlySet<string> | undefined =>
	grimoire<$ShdwGrimoire>(element as GrimoireElement, $SHDW_GRIMOIRE_SYMBOL).parts;

/**
 * Returns the element's shadow root, or null if none is attached (or
 * if it was attached in closed mode, which is not observable via this
 * accessor).
 *
 * @param element - The host element.
 * @returns The shadow root.
 */
$shdw.root = (element: Element): ShadowRoot | null => element.shadowRoot;

/**
 * Re-run exportparts propagation manually. Useful when shadow
 * contents change outside the internal $mut subscription's view.
 *
 * @param element - The host element whose parts should be merged into its parent shadow host.
 */
$shdw.propagate = (element: Element): void => propagate(element);

function propagate(element: Element): void {
	const parts = grimoire<$ShdwGrimoire>(element as GrimoireElement, $SHDW_GRIMOIRE_SYMBOL).parts;
	if (!parts || !parts.size) return;

	// Walk up to find the enclosing root. We avoid getRootNode() because
	// some DOM implementations (e.g. happy-dom) don't traverse the
	// parentNode chain through shadow boundaries the way the spec requires.
	let node: Node | null = element.parentNode;
	while (node && !(node instanceof ShadowRoot)) {
		node = node.parentNode;
	}
	if (!node) return;

	const existing = (element.getAttribute('exportparts') ?? '')
		.split(',')
		.map((s) => s.trim())
		.filter(Boolean);
	const merged = new Set<string>([...existing, ...parts]);
	element.setAttribute('exportparts', [...merged].join(', '));
}

export default $shdw;
