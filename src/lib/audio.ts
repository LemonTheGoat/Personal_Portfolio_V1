// Shared Web Audio graph for the ncmpcpp player and the cava visualizer.
// <audio> -> MediaElementSource -> analyser -> gain -> destination (audible + FFT)
// Tab capture (getDisplayMedia) feeds a second analyser that is never routed to
// the speakers, so the visualizer can read it without doubling the tab's audio.
// There is no microphone path.

export type CaptureMode = "internal" | "tab";

export interface AudioState {
	playing: boolean;
	muted: boolean;
	volume: number;
	captureMode: CaptureMode;
	live: boolean;
}

const MUTE_KEY = "portfolio_audio_muted";
const VOLUME_KEY = "portfolio_audio_volume";

let media: HTMLAudioElement | null = null;
let context: AudioContext | null = null;
let gain: GainNode | null = null;
let internalAnalyser: AnalyserNode | null = null;
let tabAnalyser: AnalyserNode | null = null;
let tabSource: MediaStreamAudioSourceNode | null = null;
let tabStream: MediaStream | null = null;
let captureMode: CaptureMode = "internal";

const listeners = new Set<(state: AudioState) => void>();

function readStored(key: string): string | null {
	try {
		return sessionStorage.getItem(key);
	} catch {
		return null;
	}
}

function writeStored(key: string, value: string) {
	try {
		sessionStorage.setItem(key, value);
	} catch {}
}

let muted = readStored(MUTE_KEY) === "true";
let volume = (() => {
	const parsed = Number.parseFloat(readStored(VOLUME_KEY) ?? "");
	return Number.isFinite(parsed) ? Math.min(1, Math.max(0, parsed)) : 0.8;
})();

function isLive(): boolean {
	if (captureMode === "tab") return tabStream !== null && tabAnalyser !== null;
	return (
		media !== null && internalAnalyser !== null && !media.paused && !media.ended
	);
}

export function getState(): AudioState {
	return {
		playing: media !== null && !media.paused && !media.ended,
		muted,
		volume,
		captureMode,
		live: isLive(),
	};
}

function emit() {
	const state = getState();
	for (const fn of listeners) fn(state);
}

export function subscribe(fn: (state: AudioState) => void): () => void {
	listeners.add(fn);
	return () => listeners.delete(fn);
}

function applyGain() {
	if (!gain || !context) return;
	const target = muted ? 0 : volume;
	gain.gain.setTargetAtTime(target, context.currentTime, 0.015);
}

function makeAnalyser(ctx: AudioContext): AnalyserNode {
	const analyser = ctx.createAnalyser();
	analyser.fftSize = 256;
	analyser.smoothingTimeConstant = 0.78;
	return analyser;
}

function ensureGraph(): AudioContext | null {
	if (context) return context;
	if (!media) return null;

	const AudioCtx =
		window.AudioContext ||
		(window as unknown as { webkitAudioContext: typeof AudioContext })
			.webkitAudioContext;
	const ctx = new AudioCtx();
	const source = ctx.createMediaElementSource(media);

	internalAnalyser = makeAnalyser(ctx);
	tabAnalyser = makeAnalyser(ctx);
	gain = ctx.createGain();

	source.connect(internalAnalyser);
	internalAnalyser.connect(gain);
	gain.connect(ctx.destination);

	context = ctx;
	applyGain();
	return ctx;
}

export function attachMedia(el: HTMLAudioElement) {
	if (media === el) return;
	media = el;
	el.addEventListener("play", emit);
	el.addEventListener("pause", emit);
	el.addEventListener("ended", emit);
}

// Call from a user gesture (click / keypress). Creates the AudioContext on
// first use and resumes it so MediaElement playback is allowed.
export async function unlockAudio(): Promise<void> {
	const ctx = ensureGraph();
	if (ctx && ctx.state !== "running") {
		try {
			await ctx.resume();
		} catch {}
	}
}

export function getLiveAnalyser(): AnalyserNode | null {
	if (!isLive()) return null;
	return captureMode === "tab" ? tabAnalyser : internalAnalyser;
}

export function setMuted(next: boolean) {
	muted = next;
	writeStored(MUTE_KEY, String(next));
	applyGain();
	emit();
}

export function toggleMuted() {
	setMuted(!muted);
}

export function setVolume(next: number) {
	volume = Math.min(1, Math.max(0, next));
	writeStored(VOLUME_KEY, volume.toFixed(2));
	applyGain();
	emit();
}

function stopTabStream() {
	if (tabSource) {
		tabSource.disconnect();
		tabSource = null;
	}
	if (tabStream) {
		for (const track of tabStream.getTracks()) track.stop();
		tabStream = null;
	}
}

export function stopTabCapture() {
	stopTabStream();
	captureMode = "internal";
	emit();
}

// Captures tab/system audio only. The video track is stopped immediately and
// the audio track feeds tabAnalyser. Returns false if the user cancels, the
// browser lacks support, or the share has no audio.
export async function startTabCapture(): Promise<boolean> {
	if (
		!navigator.mediaDevices ||
		typeof navigator.mediaDevices.getDisplayMedia !== "function"
	) {
		return false;
	}

	const ctx = ensureGraph();
	if (!ctx || !tabAnalyser) return false;

	let displayStream: MediaStream;
	try {
		displayStream = await navigator.mediaDevices.getDisplayMedia({
			video: true,
			audio: true,
		});
	} catch {
		return false;
	}

	for (const track of displayStream.getVideoTracks()) track.stop();
	const audioTracks = displayStream.getAudioTracks();
	if (audioTracks.length === 0) {
		for (const track of displayStream.getTracks()) track.stop();
		return false;
	}

	stopTabStream();
	tabStream = new MediaStream(audioTracks);
	tabSource = ctx.createMediaStreamSource(tabStream);
	tabSource.connect(tabAnalyser);
	audioTracks[0].addEventListener("ended", () => stopTabCapture());

	if (ctx.state !== "running") {
		try {
			await ctx.resume();
		} catch {}
	}

	captureMode = "tab";
	emit();
	return true;
}

export function getCaptureMode(): CaptureMode {
	return captureMode;
}
