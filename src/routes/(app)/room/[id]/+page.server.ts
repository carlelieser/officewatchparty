import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { Episodes } from '$lib/server/episodes';
import { buildVideoSource } from '$lib/server/video-source';

export const load: PageServerLoad = async ({ params, locals, platform }) => {
	const room = await locals.repos.rooms.findByAlias(params.id);

	if (!room) error(404, 'Room not found');

	const isOwner = room.owner_id === locals.user.id;
	const members = await locals.repos.rooms.getMembers(room.id);
	const episode =
		room.season !== null && room.episode !== null ? Episodes.find(room.season, room.episode) : null;
	const [comments, favorites, donationPrompt] = await Promise.all([
		locals.repos.rooms.getComments(room.id),
		locals.repos.favorites.findByUserId(locals.user.id),
		locals.repos.donations.findByUserId(locals.user.id)
	]);

	let videoUrl = '';
	let subtitlesUrl: string | null = null;
	if (room.season !== null && room.episode !== null) {
		const videoSource = await buildVideoSource(room.season, room.episode, platform?.env?.VIDEOS);
		videoUrl = videoSource.videoUrl;
		subtitlesUrl = videoSource.subtitlesUrl;
	}

	return {
		room,
		members,
		isOwner,
		episode,
		comments,
		videoUrl,
		subtitlesUrl,
		favorites,
		donationPrompt
	};
};
