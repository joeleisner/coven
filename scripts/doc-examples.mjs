// Extracts ```ts fences from JSDoc comments (src/**) and README.md, and writes
// each as a standalone module with `@joeleisner/coven` imports rewritten to
// local relative paths. Shared by the doc-example test and `check:docs`.
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';

export const root = new URL('..', import.meta.url).pathname;
export const outDir = join(root, 'src', '_test', '.doc-examples');

const exportsMap = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).exports;

function walk(dir) {
	return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
		const p = join(dir, e.name);
		if (e.isDirectory()) return e.name === '_test' || e.name === '_playground' ? [] : walk(p);
		return e.name.endsWith('.ts') && !e.name.endsWith('.test.ts') ? [p] : [];
	});
}

function extract(file) {
	const text = readFileSync(file, 'utf8');
	const isMd = file.endsWith('.md');
	const fence = /^[ \t]*(?:\*[ \t]?)?```ts([^\n]*)\n([\s\S]*?)^[ \t]*(?:\*[ \t]?)?```/gm;
	const out = [];
	for (const m of text.matchAll(fence)) {
		if (/\bignore\b/.test(m[1])) continue;
		const line = text.slice(0, m.index).split('\n').length;
		const code = m[2]
			.split('\n')
			.map((l) => (isMd ? l : l.replace(/^[ \t]*\* ?/, '')))
			.join('\n');
		out.push({ name: `${relative(root, file)}:${line}`, code });
	}
	return out;
}

function localize(code) {
	return code.replace(/(['"])@joeleisner\/coven(\/[^'"]*)?\1/g, (_, q, sub = '') => {
		const target = exportsMap[`.${sub}`];
		if (!target) throw new Error(`No export for @joeleisner/coven${sub}`);
		let rel = relative(outDir, join(root, target));
		if (!rel.startsWith('.')) rel = `./${rel}`;
		return `${q}${rel}${q}`;
	});
}

export function examples() {
	return [...walk(join(root, 'src')), join(root, 'README.md')].flatMap(extract);
}

/** Writes every example to `outDir` (clearing it first); returns `{ name, file }` per example. */
export function writeExamples() {
	rmSync(outDir, { recursive: true, force: true });
	mkdirSync(outDir, { recursive: true });
	return examples().map((ex, i) => {
		const file = join(outDir, `example-${i}.ts`);
		// `export {}` makes each snippet a module so top-level names don't collide.
		writeFileSync(file, `${localize(ex.code)}\nexport {};\n`);
		return { name: ex.name, file };
	});
}

export function cleanExamples() {
	rmSync(outDir, { recursive: true, force: true });
}
