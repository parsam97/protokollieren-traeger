<script lang="ts">
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
	const c = $derived(data.case);
	const s = $derived(data.session);

	const dateTimeFmt = new Intl.DateTimeFormat('de-DE', {
		day: '2-digit',
		month: '2-digit',
		year: 'numeric',
		hour: '2-digit',
		minute: '2-digit'
	});
</script>

<svelte:head><title>Sitzung — {c.name}</title></svelte:head>

<div class="mb-6">
	<a href="/cases/{c.id}" class="text-sm text-slate-500 hover:text-slate-900">← Zurück zu {c.name}</a>
</div>

<article class="rounded-md border border-slate-200 bg-white p-6">
	<header>
		<h1 class="text-lg font-semibold tracking-tight text-slate-900">
			{dateTimeFmt.format(new Date(s.occurred_at))}
		</h1>
		<dl class="mt-3 grid grid-cols-1 gap-x-8 gap-y-2 text-sm sm:grid-cols-2">
			<div>
				<dt class="text-xs font-medium uppercase tracking-wide text-slate-500">Modalität</dt>
				<dd class="mt-0.5 text-slate-900">{s.modality}</dd>
			</div>
			<div>
				<dt class="text-xs font-medium uppercase tracking-wide text-slate-500">Dauer</dt>
				<dd class="mt-0.5 text-slate-900">{s.duration_minutes} min</dd>
			</div>
			{#if s.location}
				<div>
					<dt class="text-xs font-medium uppercase tracking-wide text-slate-500">Ort</dt>
					<dd class="mt-0.5 text-slate-900">{s.location}</dd>
				</div>
			{/if}
			{#if s.present_persons}
				<div>
					<dt class="text-xs font-medium uppercase tracking-wide text-slate-500">Anwesend</dt>
					<dd class="mt-0.5 text-slate-900">{s.present_persons}</dd>
				</div>
			{/if}
		</dl>
	</header>

	{#if s.notes}
		<div class="mt-5 border-t border-slate-200 pt-4">
			<h2 class="text-xs font-medium uppercase tracking-wide text-slate-500">Notizen</h2>
			<p class="mt-1.5 whitespace-pre-wrap text-sm text-slate-900">{s.notes}</p>
		</div>
	{/if}
</article>
