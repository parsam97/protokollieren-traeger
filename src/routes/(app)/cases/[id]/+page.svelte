<script lang="ts">
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
	const c = $derived(data.case);

	const dateFmt = new Intl.DateTimeFormat('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });
	function formatDate(iso: string) {
		const d = new Date(iso);
		return Number.isNaN(d.getTime()) ? iso : dateFmt.format(d);
	}
</script>

<svelte:head><title>{c.name} — Protokollieren</title></svelte:head>

<div class="mb-6 flex items-center justify-between">
	<a href="/" class="text-sm text-slate-500 hover:text-slate-900">← Zurück zur Übersicht</a>
	<a
		href="/cases/{c.id}/export"
		class="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50"
	>
		Berichtsvorbereitung
	</a>
</div>

<header class="mb-6 rounded-md border border-slate-200 bg-white p-6">
	<h1 class="text-xl font-semibold tracking-tight text-slate-900">{c.name}</h1>

	<dl class="mt-4 grid grid-cols-1 gap-x-8 gap-y-3 text-sm sm:grid-cols-2">
		<div>
			<dt class="text-xs font-medium uppercase tracking-wide text-slate-500">Auftragsart</dt>
			<dd class="mt-0.5 text-slate-900">{c.assignment_type}</dd>
		</div>
		<div>
			<dt class="text-xs font-medium uppercase tracking-wide text-slate-500">Beginn</dt>
			<dd class="mt-0.5 text-slate-900">{formatDate(c.start_date)}</dd>
		</div>
		{#if c.jugendamt_contact}
			<div class="sm:col-span-2">
				<dt class="text-xs font-medium uppercase tracking-wide text-slate-500">Ansprechpartner Jugendamt</dt>
				<dd class="mt-0.5 text-slate-900">{c.jugendamt_contact}</dd>
			</div>
		{/if}
	</dl>

	{#if c.hilfeplan_goals}
		<div class="mt-5 border-t border-slate-200 pt-4">
			<h2 class="text-xs font-medium uppercase tracking-wide text-slate-500">Hilfeplan-Ziele</h2>
			<p class="mt-1.5 whitespace-pre-wrap text-sm text-slate-900">{c.hilfeplan_goals}</p>
		</div>
	{/if}
</header>

<section>
	<div class="mb-3 flex items-center justify-between">
		<h2 class="text-base font-semibold tracking-tight text-slate-900">Sitzungen</h2>
		<a
			href="/cases/{c.id}/sessions/new"
			class="rounded-md bg-slate-900 px-3 py-1.5 text-sm font-medium text-white shadow-sm hover:bg-slate-800"
		>
			Sitzung hinzufügen
		</a>
	</div>

	{#if data.sessions.length === 0}
		<div class="rounded-md border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500">
			Noch keine Sitzungen erfasst.
		</div>
	{:else}
		<ul class="divide-y divide-slate-200 overflow-hidden rounded-md border border-slate-200 bg-white">
			{#each data.sessions as s (s.id)}
				<li>
					<a href="/cases/{c.id}/sessions/{s.id}" class="block px-4 py-3 hover:bg-slate-50">
						<div class="flex items-center justify-between gap-4">
							<span class="text-sm font-medium text-slate-900">
								{new Intl.DateTimeFormat('de-DE', {
									day: '2-digit',
									month: '2-digit',
									year: 'numeric',
									hour: '2-digit',
									minute: '2-digit'
								}).format(new Date(s.occurred_at))}
							</span>
							<span class="text-xs text-slate-500">{s.modality} · {s.duration_minutes} min</span>
						</div>
					</a>
				</li>
			{/each}
		</ul>
	{/if}
</section>
