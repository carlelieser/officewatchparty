import { describe, expect, it, vi } from 'vitest';
import type { R2Bucket } from '@cloudflare/workers-types';

vi.mock('$lib/server/signed-url', () => ({
	sign: async (path: string): Promise<string> => `${path}?signed`
}));

import {
	buildSubtitlesPath,
	buildVideoPath,
	buildVideoSource,
	isSubtitlesKey
} from './video-source';

function createBucket(existingKeys: Array<string>): R2Bucket {
	async function head(objectKey: string): Promise<object | null> {
		return existingKeys.includes(objectKey) ? { key: objectKey } : null;
	}
	return { head } as unknown as R2Bucket;
}

describe('video paths', () => {
	it('puts the video and its subtitles side by side', () => {
		expect(buildVideoPath(6, 5)).toBe('/video/S06/S06E05.mp4');
		expect(buildSubtitlesPath(6, 5)).toBe('/video/S06/S06E05.vtt');
	});

	it('recognises subtitle files by extension', () => {
		expect(isSubtitlesKey('S06/S06E05.vtt')).toBe(true);
		expect(isSubtitlesKey('S06/S06E05.mp4')).toBe(false);
	});
});

describe('buildVideoSource', () => {
	it('signs the subtitles when the file exists in storage', async () => {
		const bucket = createBucket(['S06/S06E05.vtt']);

		const source = await buildVideoSource(6, 5, bucket);

		expect(source).toEqual({
			videoUrl: '/video/S06/S06E05.mp4?signed',
			subtitlesUrl: '/video/S06/S06E05.vtt?signed'
		});
	});

	it('returns no subtitles when the episode has none', async () => {
		const bucket = createBucket([]);

		const source = await buildVideoSource(6, 5, bucket);

		expect(source.subtitlesUrl).toBeNull();
		expect(source.videoUrl).toBe('/video/S06/S06E05.mp4?signed');
	});

	it('returns no subtitles when storage is not available', async () => {
		const source = await buildVideoSource(6, 5, undefined);

		expect(source.subtitlesUrl).toBeNull();
	});
});
