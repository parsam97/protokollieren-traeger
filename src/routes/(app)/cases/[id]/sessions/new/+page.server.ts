import { error, fail, redirect } from '@sveltejs/kit';
import { getCase } from '$lib/server/cases';
import { MODALITIES, createSession } from '$lib/server/case-sessions';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = ({ params }) => {
	const caseId = Number(params.id);
	if (!Number.isInteger(caseId) || caseId <= 0) throw error(404, 'Fall nicht gefunden.');
	const c = getCase(caseId);
	if (!c) throw error(404, 'Fall nicht gefunden.');
	return { case: c, modalities: MODALITIES };
};

type FormValues = {
	occurred_at: string;
	duration_minutes: string;
	modality: string;
	location: string;
	present_persons: string;
	notes: string;
};

export const actions: Actions = {
	default: async ({ request, params, locals }) => {
		const caseId = Number(params.id);
		const c = getCase(caseId);
		if (!c) throw error(404, 'Fall nicht gefunden.');

		const data = await request.formData();
		const values: FormValues = {
			occurred_at: String(data.get('occurred_at') ?? '').trim(),
			duration_minutes: String(data.get('duration_minutes') ?? '').trim(),
			modality: String(data.get('modality') ?? '').trim(),
			location: String(data.get('location') ?? '').trim(),
			present_persons: String(data.get('present_persons') ?? '').trim(),
			notes: String(data.get('notes') ?? '').trim()
		};

		if (!values.occurred_at) return fail(400, { values, error: 'Bitte Datum und Uhrzeit angeben.' });
		const duration = Number(values.duration_minutes);
		if (!Number.isFinite(duration) || duration <= 0) {
			return fail(400, { values, error: 'Bitte gültige Dauer in Minuten angeben.' });
		}
		if (!MODALITIES.includes(values.modality as (typeof MODALITIES)[number])) {
			return fail(400, { values, error: 'Bitte Modalität wählen.' });
		}

		const id = createSession({
			case_id: caseId,
			occurred_at: values.occurred_at,
			duration_minutes: Math.round(duration),
			modality: values.modality,
			location: values.location || null,
			present_persons: values.present_persons || null,
			notes: values.notes || null,
			created_by: locals.user!.id
		});

		throw redirect(303, `/cases/${caseId}/sessions/${id}`);
	}
};
