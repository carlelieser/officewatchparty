const STORAGE_KEY: string = 'owp:subtitles-enabled';

export type SubtitleStorage = Pick<Storage, 'getItem' | 'setItem'>;

/**
 * Whether the viewer wants subtitles on. They default to on, as the viewer
 * only has to switch them off once; the choice is remembered on this device.
 */
export function readSubtitlesEnabled(storage: SubtitleStorage | undefined): boolean {
	if (!storage) return true;

	try {
		return storage.getItem(STORAGE_KEY) !== 'false';
	} catch {
		return true;
	}
}

export function saveSubtitlesEnabled(storage: SubtitleStorage | undefined, enabled: boolean): void {
	if (!storage) return;

	try {
		storage.setItem(STORAGE_KEY, String(enabled));
	} catch {
		// Storage can be blocked (private mode); the choice then lasts for this visit only.
	}
}
