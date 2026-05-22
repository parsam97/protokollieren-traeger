import type { Handle } from '@sveltejs/kit';
import { loadSessionUser, sessionCookieName, seedUsersIfEmpty } from '$lib/server/auth';

seedUsersIfEmpty();

export const handle: Handle = async ({ event, resolve }) => {
	const sessionId = event.cookies.get(sessionCookieName);
	event.locals.user = sessionId ? loadSessionUser(sessionId) : null;
	return resolve(event);
};
