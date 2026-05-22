import { sveltekit } from '@sveltejs/kit/vite';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [tailwindcss(), sveltekit()],
	server: {
		host: true,
		allowedHosts: ['protokoll.electric-relaxation.com'],
		hmr: {
			host: 'protokoll.electric-relaxation.com',
			protocol: 'wss',
			clientPort: 443
		}
	}
});
