import { error, json } from '@sveltejs/kit';
import { buildVideoSource } from '$lib/server/video-source';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ url, platform }) => {
	const season = Number(url.searchParams.get('season'));
	const episode = Number(url.searchParams.get('episode'));

	if (!season || !episode) error(400, 'season and episode are required');

	const { videoUrl, subtitlesUrl } = await buildVideoSource(season, episode, platform?.env?.VIDEOS);

	return json({ url: videoUrl, subtitlesUrl });
};
