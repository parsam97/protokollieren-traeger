import { env } from '$env/dynamic/private';

export const DRAFT_REPORT_MODEL = 'gpt-4o';

export const DRAFT_REPORT_SYSTEM_PROMPT = `Du bist eine erfahrene Familienhelferin in der ambulanten Jugendhilfe in Deutschland. Du verfasst einen halbjährlichen Verlaufsbericht zum Hilfeplan für das Jugendamt, basierend auf dokumentierten Sitzungen mit einer Familie.

Auftrag:
- Schreibe einen sachlichen, professionellen Bericht in deutscher Sprache (formelles Schriftdeutsch, nicht umgangssprachlich).
- Länge: 1 bis 2 Seiten Fließtext, etwa 400 bis 700 Wörter.
- Strukturiere den Bericht entlang der im Hilfeplan vereinbarten Ziele. Für jedes Ziel: aktueller Stand, Fortschritte, Herausforderungen.
- Stütze dich AUSSCHLIESSLICH auf die in der Quelle unten dokumentierten Sitzungsnotizen. Erfinde keine Fakten, Namen, Vorfälle oder Beobachtungen.
- Wenn zu einem Hilfeplan-Ziel keine ausreichenden Notizen im Berichtszeitraum vorliegen, sage das ausdrücklich (z. B. "Zu diesem Ziel liegen im Berichtszeitraum keine ausreichenden Dokumentationen vor.").
- Schreibe in der dritten Person über die Familie, in der ersten Person Singular über deine eigenen Beobachtungen als Familienhelferin (z. B. "Im Hausbesuch am 12.05. konnte ich beobachten, dass …").
- Keine Markdown-Formatierung, keine Aufzählungszeichen, keine Überschriften — reiner Prosatext mit Absätzen.
- Beginne direkt mit dem Bericht. Kein Vorwort, keine Grußformel, keine Meta-Kommentare.`;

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
