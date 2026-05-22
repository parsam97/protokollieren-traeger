import { error } from '@sveltejs/kit';
import { getCase } from '$lib/server/cases';
import { getSession } from '$lib/server/case-sessions';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = ({ params }) => {
	const caseId = Number(params.id);
	const sessionId = Number(params.sessionId);
	if (!Number.isInteger(caseId) || caseId <= 0) throw error(404, 'Fall nicht gefunden.');
	if (!Number.isInteger(sessionId) || sessionId <= 0) throw error(404, 'Sitzung nicht gefunden.');

	const c = getCase(caseId);
	if (!c) throw error(404, 'Fall nicht gefunden.');

	const s = getSession(sessionId);
	if (!s || s.case_id !== caseId) throw error(404, 'Sitzung nicht gefunden.');

	return { case: c, session: s };
};
