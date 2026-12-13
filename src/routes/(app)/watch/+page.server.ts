import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { Episodes } from '$lib/server/episodes';
import { buildVideoSource } from '$lib/server/video-source';

export const load: PageServerLoad = async ({ url, locals, platform }) => {
	const season = Number(url.searchParams.get('season'));
	const episodeNumber = Number(url.searchParams.get('episode'));

	if (!season || !episodeNumber) error(400, 'season and episode are required');

	const episode = Episodes.find(season, episodeNumber);
	if (!episode) error(404, 'Episode not found');

	const startTimeParam = Number(url.searchParams.get('t'));
	const startTime = Number.isFinite(startTimeParam) && startTimeParam > 0 ? startTimeParam : 0;

	const [comments, videoSource] = await Promise.all([
		locals.repos.episodeComments.list(season, episodeNumber),
		buildVideoSource(season, episodeNumber, platform?.env?.VIDEOS),
		locals.repos.watchHistory.record(locals.user.id, season, episodeNumber)
	]);

	const { videoUrl, subtitlesUrl } = videoSource;

	return { episode, comments, videoUrl, subtitlesUrl, startTime };
};
