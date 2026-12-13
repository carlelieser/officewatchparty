import { describe, expect, it } from 'vitest';
import {
	readSubtitlesEnabled,
	saveSubtitlesEnabled,
	type SubtitleStorage
} from './subtitle-preference';

function createStorage(): SubtitleStorage {
	const values = new Map<string, string>();
	function getItem(key: string): string | null {
		return values.get(key) ?? null;
	}
	function setItem(key: string, value: string): void {
		values.set(key, value);
	}
	return { getItem, setItem };
}

function createBlockedStorage(): SubtitleStorage {
	function blocked(): never {
		throw new Error('storage blocked');
	}
	return { getItem: blocked, setItem: blocked };
}

describe('subtitle preference', () => {
	it('defaults to on when nothing was saved', () => {
		expect(readSubtitlesEnabled(createStorage())).toBe(true);
	});

	it('remembers that the viewer switched subtitles off', () => {
		const storage = createStorage();

		saveSubtitlesEnabled(storage, false);

		expect(readSubtitlesEnabled(storage)).toBe(false);
	});

	it('remembers that the viewer switched subtitles back on', () => {
		const storage = createStorage();
		saveSubtitlesEnabled(storage, false);

		saveSubtitlesEnabled(storage, true);

		expect(readSubtitlesEnabled(storage)).toBe(true);
	});

	it('falls back to on when storage is missing or blocked', () => {
		expect(readSubtitlesEnabled(undefined)).toBe(true);
		expect(readSubtitlesEnabled(createBlockedStorage())).toBe(true);
		expect(() => saveSubtitlesEnabled(createBlockedStorage(), false)).not.toThrow();
	});
});
