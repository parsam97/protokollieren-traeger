<script lang="ts">
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	const dateFmt = new Intl.DateTimeFormat('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });
	function formatDate(iso: string) {
		const d = new Date(iso);
		return Number.isNaN(d.getTime()) ? iso : dateFmt.format(d);
	}
</script>

<svelte:head><title>Fälle — Protokollieren</title></svelte:head>

<div class="mb-6 flex items-center justify-between">
	<h1 class="text-xl font-semibold tracking-tight">Fälle</h1>
	<a
		href="/cases/new"
		class="rounded-md bg-slate-900 px-3 py-1.5 text-sm font-medium text-white shadow-sm hover:bg-slate-800"
	>
		Neuer Fall
	</a>
</div>

{#if data.cases.length === 0}
	<div class="rounded-md border border-dashed border-slate-300 bg-white p-8 text-center">
		<p class="text-sm text-slate-600">Noch keine Fälle.</p>
		<a href="/cases/new" class="mt-3 inline-block text-sm font-medium text-slate-900 underline">
			Ersten Fall anlegen
		</a>
	</div>
{:else}
	<ul class="divide-y divide-slate-200 overflow-hidden rounded-md border border-slate-200 bg-white">
		{#each data.cases as c (c.id)}
			<li>
				<a href="/cases/{c.id}" class="block px-4 py-3 hover:bg-slate-50">
					<div class="flex items-center justify-between gap-4">
						<span class="font-medium text-slate-900">{c.name}</span>
						<span class="text-xs text-slate-500">seit {formatDate(c.start_date)}</span>
					</div>
					<div class="mt-0.5 text-xs text-slate-500">{c.assignment_type}</div>
				</a>
			</li>
		{/each}
	</ul>
{/if}
