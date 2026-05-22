<script lang="ts">
	import { untrack } from 'svelte';
	import DictationButton from '$lib/components/DictationButton.svelte';
	import type { ActionData, PageData } from './$types';

	let { data, form }: { data: PageData; form: ActionData } = $props();

	const v = $derived(form?.values);
	let notes = $state(untrack(() => v?.notes ?? ''));
</script>

<svelte:head><title>Neue Sitzung — {data.case.name}</title></svelte:head>

<div class="mb-6">
	<a href="/cases/{data.case.id}" class="text-sm text-slate-500 hover:text-slate-900">← Zurück zu {data.case.name}</a>
	<h1 class="mt-2 text-xl font-semibold tracking-tight">Neue Sitzung</h1>
</div>

<form method="POST" class="max-w-2xl space-y-5 rounded-md border border-slate-200 bg-white p-6">
	<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
		<div>
			<label for="occurred_at" class="mb-1 block text-sm font-medium text-slate-700">Zeitpunkt</label>
			<input
				id="occurred_at"
				name="occurred_at"
				type="datetime-local"
				required
				value={v?.occurred_at ?? ''}
				class="w-full rounded-md border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-slate-500 focus:outline-none focus:ring-1 focus:ring-slate-500"
			/>
		</div>

		<div>
			<label for="duration_minutes" class="mb-1 block text-sm font-medium text-slate-700">Dauer (Minuten)</label>
			<input
				id="duration_minutes"
				name="duration_minutes"
				type="number"
				min="1"
				step="1"
				required
				value={v?.duration_minutes ?? ''}
				class="w-full rounded-md border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-slate-500 focus:outline-none focus:ring-1 focus:ring-slate-500"
			/>
		</div>

		<div>
			<label for="modality" class="mb-1 block text-sm font-medium text-slate-700">Modalität</label>
			<select
				id="modality"
				name="modality"
				required
				class="w-full rounded-md border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-slate-500 focus:outline-none focus:ring-1 focus:ring-slate-500"
			>
				<option value="" disabled selected={!v?.modality}>Bitte wählen…</option>
				{#each data.modalities as m (m)}
					<option value={m} selected={v?.modality === m}>{m}</option>
				{/each}
			</select>
		</div>

		<div>
			<label for="location" class="mb-1 block text-sm font-medium text-slate-700">
				Ort <span class="text-slate-400">(optional)</span>
			</label>
			<input
				id="location"
				name="location"
				type="text"
				placeholder="z. B. zu Hause der Familie"
				value={v?.location ?? ''}
				class="w-full rounded-md border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-slate-500 focus:outline-none focus:ring-1 focus:ring-slate-500"
			/>
		</div>
	</div>

	<div>
		<label for="present_persons" class="mb-1 block text-sm font-medium text-slate-700">
			Anwesende Personen <span class="text-slate-400">(optional)</span>
		</label>
		<input
			id="present_persons"
			name="present_persons"
			type="text"
			placeholder="z. B. Mutter, ältester Sohn"
			value={v?.present_persons ?? ''}
			class="w-full rounded-md border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-slate-500 focus:outline-none focus:ring-1 focus:ring-slate-500"
		/>
	</div>

	<div>
		<div class="mb-1 flex items-center justify-between">
			<label for="notes" class="block text-sm font-medium text-slate-700">Notizen</label>
			<DictationButton bind:value={notes} />
		</div>
		<textarea
			id="notes"
			name="notes"
			rows="10"
			placeholder="Notizen tippen oder diktieren…"
			bind:value={notes}
			class="w-full rounded-md border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-slate-500 focus:outline-none focus:ring-1 focus:ring-slate-500"
		></textarea>
	</div>

	{#if form?.error}
		<p class="text-sm text-red-600">{form.error}</p>
	{/if}

	<div class="flex items-center gap-3 pt-2">
		<button
			type="submit"
			class="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-slate-800"
		>
			Sitzung speichern
		</button>
		<a href="/cases/{data.case.id}" class="text-sm text-slate-500 hover:text-slate-900">Abbrechen</a>
	</div>
</form>
