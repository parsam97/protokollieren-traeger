<script lang="ts">
	import type { ActionData, PageData } from './$types';

	let { data, form }: { data: PageData; form: ActionData } = $props();

	const v = $derived(form?.values);
</script>

<svelte:head><title>Neuer Fall — Protokollieren</title></svelte:head>

<div class="mb-6">
	<a href="/" class="text-sm text-slate-500 hover:text-slate-900">← Zurück zur Übersicht</a>
	<h1 class="mt-2 text-xl font-semibold tracking-tight">Neuer Fall</h1>
</div>

<form method="POST" class="max-w-xl space-y-5 rounded-md border border-slate-200 bg-white p-6">
	<div>
		<label for="name" class="mb-1 block text-sm font-medium text-slate-700">Fallname</label>
		<input
			id="name"
			name="name"
			type="text"
			required
			placeholder="z. B. Familie Müller"
			value={v?.name ?? ''}
			class="w-full rounded-md border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-slate-500 focus:outline-none focus:ring-1 focus:ring-slate-500"
		/>
	</div>

	<div>
		<label for="assignment_type" class="mb-1 block text-sm font-medium text-slate-700">Auftragsart</label>
		<select
			id="assignment_type"
			name="assignment_type"
			required
			class="w-full rounded-md border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-slate-500 focus:outline-none focus:ring-1 focus:ring-slate-500"
		>
			<option value="" disabled selected={!v?.assignment_type}>Bitte wählen…</option>
			{#each data.assignmentTypes as t (t)}
				<option value={t} selected={v?.assignment_type === t}>{t}</option>
			{/each}
		</select>
	</div>

	<div>
		<label for="start_date" class="mb-1 block text-sm font-medium text-slate-700">Startdatum</label>
		<input
			id="start_date"
			name="start_date"
			type="date"
			required
			value={v?.start_date ?? ''}
			class="w-full rounded-md border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-slate-500 focus:outline-none focus:ring-1 focus:ring-slate-500"
		/>
	</div>

	<div>
		<label for="jugendamt_contact" class="mb-1 block text-sm font-medium text-slate-700">
			Ansprechpartner Jugendamt <span class="text-slate-400">(optional)</span>
		</label>
		<input
			id="jugendamt_contact"
			name="jugendamt_contact"
			type="text"
			placeholder="Name, Telefon, E-Mail"
			value={v?.jugendamt_contact ?? ''}
			class="w-full rounded-md border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-slate-500 focus:outline-none focus:ring-1 focus:ring-slate-500"
		/>
	</div>

	<div>
		<label for="hilfeplan_goals" class="mb-1 block text-sm font-medium text-slate-700">
			Hilfeplan-Ziele <span class="text-slate-400">(optional)</span>
		</label>
		<textarea
			id="hilfeplan_goals"
			name="hilfeplan_goals"
			rows="5"
			placeholder="z. B. Erziehungskompetenzen stärken, Schulanbindung sichern, …"
			class="w-full rounded-md border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-slate-500 focus:outline-none focus:ring-1 focus:ring-slate-500"
		>{v?.hilfeplan_goals ?? ''}</textarea>
	</div>

	{#if form?.error}
		<p class="text-sm text-red-600">{form.error}</p>
	{/if}

	<div class="flex items-center gap-3 pt-2">
		<button
			type="submit"
			class="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-slate-800"
		>
			Fall anlegen
		</button>
		<a href="/" class="text-sm text-slate-500 hover:text-slate-900">Abbrechen</a>
	</div>
</form>
