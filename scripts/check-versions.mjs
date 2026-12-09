// Fails if package.json and jsr.json disagree on version or exports.
import { readFileSync } from 'node:fs';
import { isDeepStrictEqual } from 'node:util';

const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
const jsr = JSON.parse(readFileSync('jsr.json', 'utf8'));
const errors = [];
for (const key of ['name', 'version', 'license', 'exports']) {
	if (!isDeepStrictEqual(pkg[key], jsr[key]))
		errors.push(`${key} differs between package.json and jsr.json`);
}
if (process.env.GITHUB_REF_NAME?.startsWith('v')) {
	const tag = process.env.GITHUB_REF_NAME.slice(1);
	if (tag !== pkg.version) errors.push(`tag ${tag} != version ${pkg.version}`);
}
if (errors.length) {
	console.error(errors.join('\n'));
	process.exit(1);
}
