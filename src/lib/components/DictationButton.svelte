<script lang="ts">
	let { value = $bindable('') }: { value: string } = $props();

	let recording = $state(false);
	let transcribing = $state(false);
	let elapsed = $state(0);
	let errorMsg = $state<string | null>(null);

	let mediaRecorder: MediaRecorder | null = null;
	let chunks: Blob[] = [];
	let timerId: ReturnType<typeof setInterval> | null = null;

	function formatElapsed(s: number) {
		const m = Math.floor(s / 60);
		const r = s % 60;
		return `${m}:${r.toString().padStart(2, '0')}`;
	}

	async function start() {
		errorMsg = null;
		try {
			const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
			chunks = [];
			mediaRecorder = new MediaRecorder(stream);
			mediaRecorder.ondataavailable = (e) => {
				if (e.data.size > 0) chunks.push(e.data);
			};
			mediaRecorder.onstop = async () => {
				stream.getTracks().forEach((t) => t.stop());
				const mime = mediaRecorder?.mimeType || 'audio/webm';
				const blob = new Blob(chunks, { type: mime });
				await transcribe(blob, mime);
			};
			mediaRecorder.start();
			recording = true;
			elapsed = 0;
			timerId = setInterval(() => (elapsed += 1), 1000);
		} catch (e) {
			errorMsg = e instanceof Error ? `Mikrofonzugriff fehlgeschlagen: ${e.message}` : 'Mikrofonzugriff fehlgeschlagen.';
		}
	}

	function stop() {
		if (timerId !== null) {
			clearInterval(timerId);
			timerId = null;
		}
		recording = false;
		mediaRecorder?.stop();
	}

	async function transcribe(blob: Blob, mime: string) {
		transcribing = true;
		try {
			const ext = (mime.split('/')[1] || 'webm').split(';')[0];
			const fd = new FormData();
			fd.append('audio', blob, `dictation.${ext}`);
			const res = await fetch('/api/transcribe', { method: 'POST', body: fd });
			if (!res.ok) {
				const body = await res.text().catch(() => '');
				throw new Error(`Transkription fehlgeschlagen (HTTP ${res.status}). ${body.slice(0, 200)}`);
			}
			const { text }: { text: string } = await res.json();
			value = value ? `${value.trimEnd()}\n\n${text}` : text;
		} catch (e) {
			errorMsg = e instanceof Error ? e.message : 'Transkription fehlgeschlagen.';
		} finally {
			transcribing = false;
		}
	}
</script>

<div class="flex items-center gap-3">
	{#if !recording && !transcribing}
		<button
			type="button"
			onclick={start}
			class="inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50"
		>
			<span class="h-2 w-2 rounded-full bg-red-500"></span>
			Aufnahme starten
		</button>
	{:else if recording}
		<button
			type="button"
			onclick={stop}
			class="inline-flex items-center gap-2 rounded-md bg-red-600 px-3 py-1.5 text-sm font-medium text-white shadow-sm hover:bg-red-700"
		>
			<span class="h-2 w-2 animate-pulse rounded-full bg-white"></span>
			Stop · {formatElapsed(elapsed)}
		</button>
	{:else}
		<span class="inline-flex items-center gap-2 text-sm text-slate-600">
			<svg class="h-4 w-4 animate-spin text-slate-400" viewBox="0 0 24 24" fill="none">
				<circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="3" class="opacity-25"></circle>
				<path d="M4 12a8 8 0 018-8" stroke="currentColor" stroke-width="3" stroke-linecap="round"></path>
			</svg>
			Wird transkribiert…
		</span>
	{/if}

	{#if errorMsg}
		<span class="text-sm text-red-600">{errorMsg}</span>
	{/if}
</div>
