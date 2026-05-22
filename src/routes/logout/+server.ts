import { redirect } from '@sveltejs/kit';
import { deleteSession, sessionCookieName } from '$lib/server/auth';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = ({ cookies }) => {
	const sessionId = cookies.get(sessionCookieName);
	if (sessionId) deleteSession(sessionId);
	cookies.delete(sessionCookieName, { path: '/' });
	throw redirect(303, '/login');
};
