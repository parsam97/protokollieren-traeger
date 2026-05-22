import { listCases } from '$lib/server/cases';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = () => {
	return { cases: listCases() };
};
