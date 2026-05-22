import { error } from '@sveltejs/kit';
import { getCase } from '$lib/server/cases';
import { listSessionsForCase } from '$lib/server/case-sessions';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = ({ params }) => {
	const id = Number(params.id);
	if (!Number.isInteger(id) || id <= 0) throw error(404, 'Fall nicht gefunden.');
	const c = getCase(id);
	if (!c) throw error(404, 'Fall nicht gefunden.');
	return { case: c, sessions: listSessionsForCase(id) };
};
