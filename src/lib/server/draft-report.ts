import { env } from '$env/dynamic/private';
import DRAFT_REPORT_SYSTEM_PROMPT from './draft-report.md?raw';

export { DRAFT_REPORT_SYSTEM_PROMPT };

export const DRAFT_REPORT_MODEL = 'gpt-4o';

export type DraftStreamPart = { type: 'text'; value: string } | { type: 'error'; value: string };

export async function* streamDraftReport(sourceMarkdown: string): AsyncGenerator<DraftStreamPart> {
	if (!env.OPENAI_API_KEY) {
		yield { type: 'error', value: 'OPENAI_API_KEY ist nicht gesetzt.' };
		return;
	}

	const res = await fetch('https://api.openai.com/v1/chat/completions', {
		method: 'POST',
		headers: {
			Authorization: `Bearer ${env.OPENAI_API_KEY}`,
			'Content-Type': 'application/json'
		},
		body: JSON.stringify({
			model: DRAFT_REPORT_MODEL,
			stream: true,
			temperature: 0.4,
			max_tokens: 1500,
			messages: [
				{ role: 'system', content: DRAFT_REPORT_SYSTEM_PROMPT },
				{ role: 'user', content: `Quelle (Fallakte mit Sitzungsnotizen):\n\n${sourceMarkdown}` }
			]
		})
	});

	if (!res.ok || !res.body) {
		const body = await res.text().catch(() => '');
		yield { type: 'error', value: `OpenAI-Fehler ${res.status}: ${body.slice(0, 300)}` };
		return;
	}

	const reader = res.body.getReader();
	const decoder = new TextDecoder();
	let buffer = '';

	while (true) {
		const { done, value } = await reader.read();
		if (done) break;
		buffer += decoder.decode(value, { stream: true });
		const lines = buffer.split('\n');
		buffer = lines.pop() ?? '';
		for (const line of lines) {
			const trimmed = line.trim();
			if (!trimmed.startsWith('data:')) continue;
			const data = trimmed.slice(5).trim();
			if (data === '[DONE]') return;
			try {
				const parsed = JSON.parse(data) as {
					choices?: Array<{ delta?: { content?: string } }>;
				};
				const delta = parsed.choices?.[0]?.delta?.content;
				if (delta) yield { type: 'text', value: delta };
			} catch {
				// ignore partial-line parse errors
			}
		}
	}
}
