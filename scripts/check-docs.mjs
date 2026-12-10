// Type-checks every doc example (JSDoc + README) against the local source.
import { spawnSync } from 'node:child_process';
import { cleanExamples, writeExamples } from './doc-examples.mjs';

const count = writeExamples().length;
const { status } = spawnSync('npx', ['tsc', '-p', 'tsconfig.docs.json'], { stdio: 'inherit' });
cleanExamples();
if (status) process.exit(status);
console.log(`Type-checked ${count} doc examples.`);
