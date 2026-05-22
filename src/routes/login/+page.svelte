<script lang="ts">
	import type { ActionData } from './$types';

	let { form }: { form: ActionData } = $props();
</script>

<svelte:head><title>Anmelden — Protokollieren</title></svelte:head>

<main class="mx-auto flex min-h-screen max-w-sm flex-col justify-center px-6 py-12">
	<h1 class="mb-8 text-2xl font-semibold tracking-tight text-slate-900">Anmelden</h1>

	<form method="POST" class="space-y-5">
		<div>
			<label for="username" class="mb-1 block text-sm font-medium text-slate-700">Benutzername</label>
			<input
				id="username"
				name="username"
				type="text"
				autocomplete="username"
				required
				value={form?.username ?? ''}
				class="w-full rounded-md border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-slate-500 focus:outline-none focus:ring-1 focus:ring-slate-500"
			/>
		</div>

		<div>
			<label for="password" class="mb-1 block text-sm font-medium text-slate-700">Passwort</label>
			<input
				id="password"
				name="password"
				type="password"
				autocomplete="current-password"
				required
				class="w-full rounded-md border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-slate-500 focus:outline-none focus:ring-1 focus:ring-slate-500"
			/>
		</div>

		{#if form?.error}
			<p class="text-sm text-red-600">{form.error}</p>
		{/if}

		<button
			type="submit"
			class="w-full rounded-md bg-slate-900 px-3 py-2 text-sm font-medium text-white shadow-sm hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-500 focus:ring-offset-2"
		>
			Anmelden
		</button>
	</form>
</main>
