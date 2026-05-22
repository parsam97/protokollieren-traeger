import { fail, redirect } from '@sveltejs/kit';
import {
	createSession,
	findUserByUsername,
	sessionCookieName,
	sessionCookieMaxAgeSeconds,
	verifyPassword
} from '$lib/server/auth';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = ({ locals }) => {
	if (locals.user) throw redirect(303, '/');
	return {};
};

export const actions: Actions = {
	default: async ({ request, cookies }) => {
		const data = await request.formData();
		const username = String(data.get('username') ?? '').trim().toLowerCase();
		const password = String(data.get('password') ?? '');

		if (!username || !password) {
			return fail(400, { username, error: 'Bitte Benutzername und Passwort eingeben.' });
		}

		const user = findUserByUsername(username);
		if (!user || !verifyPassword(password, user)) {
			return fail(401, { username, error: 'Ungültige Anmeldedaten.' });
		}

		const session = createSession(user.id);
		cookies.set(sessionCookieName, session.id, {
			path: '/',
			httpOnly: true,
			sameSite: 'lax',
			secure: process.env.NODE_ENV === 'production',
			maxAge: sessionCookieMaxAgeSeconds
		});

		throw redirect(303, '/');
	}
};
