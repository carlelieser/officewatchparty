import type { R2Bucket } from '@cloudflare/workers-types';
import type { VideoSource } from '$lib/features/video/types';
import { sign } from '$lib/server/signed-url';
import { padNumber } from '$lib/shared/format';

const VIDEO_PATH_PREFIX: string = '/video/';
const SUBTITLES_EXTENSION: string = '.vtt';

function buildEpisodeBasePath(season: number, episode: number): string {
	const seasonCode = `S${padNumber(season)}`;
	return `${VIDEO_PATH_PREFIX}${seasonCode}/${seasonCode}E${padNumber(episode)}`;
}

export function buildVideoPath(season: number, episode: number): string {
	return `${buildEpisodeBasePath(season, episode)}.mp4`;
}

export function buildSubtitlesPath(season: number, episode: number): string {
	return `${buildEpisodeBasePath(season, episode)}${SUBTITLES_EXTENSION}`;
}

export function isSubtitlesKey(objectKey: string): boolean {
	return objectKey.endsWith(SUBTITLES_EXTENSION);
}

async function subtitlesExist(videos: R2Bucket | undefined, path: string): Promise<boolean> {
	if (!videos) return false;

	const objectKey = path.slice(VIDEO_PATH_PREFIX.length);
	const head = await videos.head(objectKey);
	return head !== null;
}

/**
 * Sign the episode's video URL and, when a subtitle file sits next to the video
 * in storage, its subtitle URL too. Episodes without subtitles get `null`.
 */
export async function buildVideoSource(
	season: number,
	episode: number,
	videos: R2Bucket | undefined
): Promise<VideoSource> {
	const subtitlesPath = buildSubtitlesPath(season, episode);
	const hasSubtitles = await subtitlesExist(videos, subtitlesPath);

	const videoUrl = await sign(buildVideoPath(season, episode));
	const subtitlesUrl = hasSubtitles ? await sign(subtitlesPath) : null;

	return { videoUrl, subtitlesUrl };
}
