<script lang="ts">
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
	const c = $derived(data.case);
	const sessions = $derived(data.sessions);

	let copyState = $state<'idle' | 'copied' | 'error'>('idle');

	let draft = $state('');
	let drafting = $state(false);
	let draftError = $state<string | null>(null);
	let draftCopyState = $state<'idle' | 'copied' | 'error'>('idle');

	const dateFmt = new Intl.DateTimeFormat('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });
	const dateTimeFmt = new Intl.DateTimeFormat('de-DE', {
		day: '2-digit',
		month: '2-digit',
		year: 'numeric',
		hour: '2-digit',
		minute: '2-digit'
	});

	function fmtDate(iso: string) {
		const d = new Date(iso);
		return Number.isNaN(d.getTime()) ? iso : dateFmt.format(d);
	}
	function fmtDateTime(iso: string) {
		const d = new Date(iso);
		return Number.isNaN(d.getTime()) ? iso : dateTimeFmt.format(d);
	}

	async function copyMarkdown() {
		try {
			await navigator.clipboard.writeText(data.markdown);
			copyState = 'copied';
			setTimeout(() => (copyState = 'idle'), 2000);
		} catch {
			copyState = 'error';
			setTimeout(() => (copyState = 'idle'), 3000);
		}
	}

	function downloadMarkdown() {
		const blob = new Blob([data.markdown], { type: 'text/markdown;charset=utf-8' });
		const url = URL.createObjectURL(blob);
		const a = document.createElement('a');
		a.href = url;
		a.download = data.filename;
		document.body.appendChild(a);
		a.click();
		document.body.removeChild(a);
		URL.revokeObjectURL(url);
	}

	async function generateDraft() {
		draft = '';
		draftError = null;
		drafting = true;
		try {
			const res = await fetch('/api/draft-report', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ caseId: c.id })
			});
			if (!res.ok || !res.body) {
				const body = await res.text().catch(() => '');
				throw new Error(`HTTP ${res.status}. ${body.slice(0, 200)}`);
			}
			const reader = res.body.getReader();
			const decoder = new TextDecoder();
			while (true) {
				const { done, value } = await reader.read();
				if (done) break;
				draft += decoder.decode(value, { stream: true });
			}
		} catch (e) {
			draftError = e instanceof Error ? e.message : 'Entwurf konnte nicht erstellt werden.';
		} finally {
			drafting = false;
		}
	}

	async function copyDraft() {
		try {
			await navigator.clipboard.writeText(draft);
			draftCopyState = 'copied';
			setTimeout(() => (draftCopyState = 'idle'), 2000);
		} catch {
			draftCopyState = 'error';
			setTimeout(() => (draftCopyState = 'idle'), 3000);
		}
	}

	function downloadDraft() {
		const blob = new Blob([draft], { type: 'text/plain;charset=utf-8' });
		const url = URL.createObjectURL(blob);
		const a = document.createElement('a');
		a.href = url;
		a.download = data.filename.replace(/\.md$/, '-entwurf.txt');
		document.body.appendChild(a);
		a.click();
		document.body.removeChild(a);
		URL.revokeObjectURL(url);
	}
</script>

<svelte:head><title>Berichtsvorbereitung — {c.name}</title></svelte:head>

<div class="mb-6 flex flex-wrap items-end justify-between gap-3">
	<div>
		<a href="/cases/{c.id}" class="text-sm text-slate-500 hover:text-slate-900">← Zurück zu {c.name}</a>
		<h1 class="mt-2 text-xl font-semibold tracking-tight">Berichtsvorbereitung</h1>
		<p class="mt-1 text-sm text-slate-500">
			Bericht-Entwurf auf Basis der dokumentierten Sitzungen und Hilfeplan-Ziele.
		</p>
	</div>
	<div class="flex items-center gap-2">
		<button
			type="button"
			onclick={copyMarkdown}
			class="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50"
		>
			{copyState === 'copied' ? 'Kopiert ✓' : copyState === 'error' ? 'Fehler' : 'Quelle kopieren (MD)'}
		</button>
		<button
			type="button"
			onclick={downloadMarkdown}
			class="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50"
		>
			Quelle herunterladen (MD)
		</button>
	</div>
</div>

<section class="mb-8 rounded-md border border-slate-200 bg-white p-6">
	<div class="mb-4 flex flex-wrap items-center justify-between gap-3">
		<div>
			<h2 class="text-base font-semibold tracking-tight">Bericht-Entwurf</h2>
			<p class="mt-0.5 text-xs text-slate-500">
				Automatisch generiert aus den dokumentierten Sitzungen. Bitte vor der Abgabe prüfen und überarbeiten.
			</p>
		</div>
		<div class="flex items-center gap-2">
			{#if draft && !drafting}
				<button
					type="button"
					onclick={copyDraft}
					class="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50"
				>
					{draftCopyState === 'copied' ? 'Kopiert ✓' : draftCopyState === 'error' ? 'Fehler' : 'Entwurf kopieren'}
				</button>
				<button
					type="button"
					onclick={downloadDraft}
					class="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50"
				>
					Entwurf herunterladen
				</button>
			{/if}
			<button
				type="button"
				onclick={generateDraft}
				disabled={drafting}
				class="rounded-md bg-slate-900 px-3 py-1.5 text-sm font-medium text-white shadow-sm hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
			>
				{#if drafting}
					Wird erstellt…
				{:else if draft}
					Neuer Entwurf
				{:else}
					Entwurf erstellen
				{/if}
			</button>
		</div>
	</div>

	{#if draftError}
		<p class="mb-3 text-sm text-red-600">{draftError}</p>
	{/if}

	{#if !draft && !drafting && !draftError}
		<p class="text-sm italic text-slate-500">
			Noch kein Entwurf erstellt. Klick auf „Entwurf erstellen" startet die Generierung.
		</p>
	{:else if draft}
		<article class="whitespace-pre-wrap text-sm leading-relaxed text-slate-900">{draft}{#if drafting}<span class="ml-0.5 inline-block h-4 w-2 -translate-y-px animate-pulse bg-slate-400 align-middle"></span>{/if}</article>
	{:else if drafting}
		<p class="text-sm italic text-slate-500">Entwurf wird erstellt…</p>
	{/if}
</section>

<h2 class="mb-3 text-base font-semibold tracking-tight text-slate-900">Quellmaterial</h2>

<article class="rounded-md border border-slate-200 bg-white p-8 leading-relaxed text-slate-900">
	<h2 class="text-2xl font-semibold tracking-tight">{c.name}</h2>

	<ul class="mt-3 space-y-1 text-sm">
		<li><span class="text-slate-500">Auftragsart:</span> {c.assignment_type}</li>
		<li><span class="text-slate-500">Beginn:</span> {fmtDate(c.start_date)}</li>
		{#if c.jugendamt_contact}
			<li><span class="text-slate-500">Ansprechpartner Jugendamt:</span> {c.jugendamt_contact}</li>
		{/if}
	</ul>

	{#if c.hilfeplan_goals}
		<section class="mt-6">
			<h3 class="text-base font-semibold tracking-tight">Hilfeplan-Ziele</h3>
			<p class="mt-2 whitespace-pre-wrap text-sm">{c.hilfeplan_goals}</p>
		</section>
	{/if}

	<section class="mt-6">
		<h3 class="text-base font-semibold tracking-tight">Sitzungen</h3>

		{#if sessions.length === 0}
			<p class="mt-2 text-sm italic text-slate-500">Keine Sitzungen erfasst.</p>
		{:else}
			<div class="mt-2 space-y-6">
				{#each sessions as s, i (s.id)}
					<div>
						<h4 class="text-sm font-semibold text-slate-900">
							{fmtDateTime(s.occurred_at)} — {s.modality} · {s.duration_minutes} min
						</h4>
						{#if s.location || s.present_persons}
							<ul class="mt-1 space-y-0.5 text-sm text-slate-700">
								{#if s.location}<li><span class="text-slate-500">Ort:</span> {s.location}</li>{/if}
								{#if s.present_persons}<li><span class="text-slate-500">Anwesend:</span> {s.present_persons}</li>{/if}
							</ul>
						{/if}
						{#if s.notes}
							<p class="mt-2 whitespace-pre-wrap text-sm">{s.notes}</p>
						{/if}
						{#if i < sessions.length - 1}
							<hr class="mt-6 border-slate-200" />
						{/if}
					</div>
				{/each}
			</div>
		{/if}
	</section>
</article>
