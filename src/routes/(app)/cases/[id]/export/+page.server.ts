import { error } from '@sveltejs/kit';
import { getCase } from '$lib/server/cases';
import { buildCaseMarkdown, exportFilename, listSessionsForExport } from '$lib/server/case-export';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = ({ params }) => {
	const caseId = Number(params.id);
	if (!Number.isInteger(caseId) || caseId <= 0) throw error(404, 'Fall nicht gefunden.');
	const c = getCase(caseId);
	if (!c) throw error(404, 'Fall nicht gefunden.');

	const sessions = listSessionsForExport(caseId);
	const markdown = buildCaseMarkdown(c, sessions);
	const filename = exportFilename(c);

	return { case: c, sessions, markdown, filename };
};
