import { error } from '@sveltejs/kit';
import { getCase } from '$lib/server/cases';
import { buildCaseMarkdown, listSessionsForExport } from '$lib/server/case-export';
import { streamDraftReport } from '$lib/server/draft-report';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ request, locals }) => {
	if (!locals.user) throw error(401, 'Nicht angemeldet.');

	const body = (await request.json().catch(() => ({}))) as { caseId?: unknown };
	const id = Number(body.caseId);
	if (!Number.isInteger(id) || id <= 0) throw error(400, 'Ungültige Fall-ID.');

	const c = getCase(id);
	if (!c) throw error(404, 'Fall nicht gefunden.');

	const sessions = listSessionsForExport(id);
	const source = buildCaseMarkdown(c, sessions);

	const encoder = new TextEncoder();
	const stream = new ReadableStream<Uint8Array>({
		async start(controller) {
			try {
				for await (const part of streamDraftReport(source)) {
					if (part.type === 'text') {
						controller.enqueue(encoder.encode(part.value));
					} else {
						controller.enqueue(encoder.encode(`\n\n[Fehler beim Generieren: ${part.value}]`));
						break;
					}
				}
			} catch (e) {
				const msg = e instanceof Error ? e.message : String(e);
				controller.enqueue(encoder.encode(`\n\n[Unerwarteter Fehler: ${msg}]`));
			} finally {
				controller.close();
			}
		}
	});

	return new Response(stream, {
		headers: {
			'Content-Type': 'text/plain; charset=utf-8',
			'Cache-Control': 'no-cache, no-transform',
			'X-Accel-Buffering': 'no'
		}
	});
};
