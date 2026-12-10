import { pathToFileURL } from 'node:url';
import { afterAll, describe, test } from 'vitest';
import { cleanExamples, writeExamples } from '../../scripts/doc-examples.mjs';
import './setup.ts';

/**
 * Runs every ```ts fence found in JSDoc comments (src/**) and README.md,
 * replacing `deno test --doc`. Fences tagged `ignore` are skipped, as in Deno.
 * Extraction lives in scripts/doc-examples.mjs (shared with `npm run check:docs`).
 */
const examples = writeExamples();
afterAll(cleanExamples);

describe('doc examples', () => {
	test.each(examples.map((e) => [e.name, e.file] as const))('%s', async (_name, file) => {
		// Examples may query for common elements; give them a fresh DOM.
		document.body.innerHTML = '<button></button>';
		await import(/* @vite-ignore */ pathToFileURL(file).href);
	});
});
