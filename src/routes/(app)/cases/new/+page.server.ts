import { fail, redirect } from '@sveltejs/kit';
import { ASSIGNMENT_TYPES, createCase } from '$lib/server/cases';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = () => {
	return { assignmentTypes: ASSIGNMENT_TYPES };
};

type FormValues = {
	name: string;
	assignment_type: string;
	start_date: string;
	jugendamt_contact: string;
	hilfeplan_goals: string;
};

export const actions: Actions = {
	default: async ({ request, locals }) => {
		const data = await request.formData();
		const values: FormValues = {
			name: String(data.get('name') ?? '').trim(),
			assignment_type: String(data.get('assignment_type') ?? '').trim(),
			start_date: String(data.get('start_date') ?? '').trim(),
			jugendamt_contact: String(data.get('jugendamt_contact') ?? '').trim(),
			hilfeplan_goals: String(data.get('hilfeplan_goals') ?? '').trim()
		};

		if (!values.name) return fail(400, { values, error: 'Bitte Fallname eingeben.' });
		if (!ASSIGNMENT_TYPES.includes(values.assignment_type as (typeof ASSIGNMENT_TYPES)[number])) {
			return fail(400, { values, error: 'Bitte gültige Auftragsart wählen.' });
		}
		if (!values.start_date) return fail(400, { values, error: 'Bitte Startdatum wählen.' });

		const id = createCase({
			name: values.name,
			assignment_type: values.assignment_type,
			start_date: values.start_date,
			jugendamt_contact: values.jugendamt_contact || null,
			hilfeplan_goals: values.hilfeplan_goals || null,
			created_by: locals.user!.id
		});

		throw redirect(303, `/cases/${id}`);
	}
};
