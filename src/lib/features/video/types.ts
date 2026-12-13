export type VideoSource = {
	videoUrl: string;
	// Null when the episode has no subtitle file in storage.
	subtitlesUrl: string | null;
};
