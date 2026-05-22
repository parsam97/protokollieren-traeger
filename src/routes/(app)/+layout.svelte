<script lang="ts">
	import type { LayoutData } from './$types';

	let { data, children }: { data: LayoutData; children: any } = $props();
</script>

<div class="min-h-screen bg-slate-50 text-slate-900">
	<header class="border-b border-slate-200 bg-white">
		<div class="mx-auto flex max-w-5xl items-center justify-between px-6 py-3">
			<a href="/" class="text-sm font-semibold tracking-tight">Protokollieren</a>
			<div class="flex items-center gap-4 text-sm text-slate-600">
				<span>{data.user.displayName}</span>
				<form method="POST" action="/logout">
					<button type="submit" class="text-slate-500 underline-offset-2 hover:text-slate-900 hover:underline">
						Abmelden
					</button>
				</form>
			</div>
		</div>
	</header>

	<main class="mx-auto max-w-5xl px-6 py-8">
		{@render children()}
	</main>
</div>
