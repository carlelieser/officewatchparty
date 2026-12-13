import type { VideoSource } from './types';

type VideoUrlResponse = {
	url: string;
	subtitlesUrl: string | null;
};

export async function fetchVideoSource(season: number, episode: number): Promise<VideoSource> {
	const response = await fetch(`/api/video-url?season=${season}&episode=${episode}`);
	const data: VideoUrlResponse = await response.json();
	return { videoUrl: data.url, subtitlesUrl: data.subtitlesUrl };
}
