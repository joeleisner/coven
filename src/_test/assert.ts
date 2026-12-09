import nodeAssert from 'node:assert/strict';

/** Minimal assertion helpers (the subset of `@std/assert` the suite uses). */
export function assert(value: unknown, message?: string): asserts value {
	nodeAssert.ok(value, message);
}
export function assertEquals<T>(actual: T, expected: T, message?: string): void {
	nodeAssert.deepStrictEqual(actual, expected, message);
}
export function assertStrictEquals<T>(actual: unknown, expected: T, message?: string): void {
	nodeAssert.strictEqual(actual, expected, message);
}
export function assertNotStrictEquals<T>(actual: T, expected: T, message?: string): void {
	nodeAssert.notStrictEqual(actual, expected, message);
}
export function assertThrows(fn: () => unknown, message?: string): void {
	nodeAssert.throws(fn, message);
}
