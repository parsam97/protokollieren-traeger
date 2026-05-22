import { error, json } from '@sveltejs/kit';
import { env } from '$env/dynamic/private';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ request, locals }) => {
	if (!locals.user) throw error(401, 'Nicht angemeldet.');
	if (!env.OPENAI_API_KEY) throw error(500, 'OPENAI_API_KEY ist nicht gesetzt.');

	const form = await request.formData();
	const file = form.get('audio');
	if (!(file instanceof File)) throw error(400, 'Audio-Datei fehlt.');

	const out = new FormData();
	out.append('file', file, file.name || 'audio.webm');
	out.append('model', 'whisper-1');
	out.append('language', 'de');

	const res = await fetch('https://api.openai.com/v1/audio/transcriptions', {
		method: 'POST',
		headers: { Authorization: `Bearer ${env.OPENAI_API_KEY}` },
		body: out
	});

	if (!res.ok) {
		const body = await res.text().catch(() => '');
		throw error(502, `Whisper-API-Fehler ${res.status}: ${body.slice(0, 300)}`);
	}

	const data = (await res.json()) as { text?: string };
	return json({ text: data.text ?? '' });
};
