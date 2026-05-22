import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { db } from './db';

const SESSION_COOKIE = 'session';
const SESSION_TTL_DAYS = 30;
const SCRYPT_KEYLEN = 64;

export type UserRow = {
	id: number;
	username: string;
	display_name: string;
	password_hash: string;
	password_salt: string;
};

export function hashPassword(password: string, saltHex?: string) {
	const salt = saltHex ?? randomBytes(16).toString('hex');
	const hash = scryptSync(password, salt, SCRYPT_KEYLEN).toString('hex');
	return { hash, salt };
}

export function verifyPassword(password: string, user: Pick<UserRow, 'password_hash' | 'password_salt'>) {
	const candidate = scryptSync(password, user.password_salt, SCRYPT_KEYLEN);
	const stored = Buffer.from(user.password_hash, 'hex');
	if (candidate.length !== stored.length) return false;
	return timingSafeEqual(candidate, stored);
}

export function findUserByUsername(username: string): UserRow | undefined {
	return db
		.prepare<string, UserRow>('SELECT id, username, display_name, password_hash, password_salt FROM users WHERE username = ?')
		.get(username);
}

export function findUserById(id: number) {
	return db
		.prepare<number, { id: number; username: string; display_name: string }>(
			'SELECT id, username, display_name FROM users WHERE id = ?'
		)
		.get(id);
}

export function createSession(userId: number) {
	const id = randomBytes(32).toString('hex');
	const expiresAt = new Date(Date.now() + SESSION_TTL_DAYS * 24 * 60 * 60 * 1000).toISOString();
	db.prepare('INSERT INTO auth_sessions (id, user_id, expires_at) VALUES (?, ?, ?)').run(id, userId, expiresAt);
	return { id, expiresAt };
}

export function deleteSession(sessionId: string) {
	db.prepare('DELETE FROM auth_sessions WHERE id = ?').run(sessionId);
}

export function loadSessionUser(sessionId: string) {
	const row = db
		.prepare<string, { id: number; username: string; display_name: string; expires_at: string }>(
			`SELECT u.id, u.username, u.display_name, s.expires_at
			 FROM auth_sessions s
			 JOIN users u ON u.id = s.user_id
			 WHERE s.id = ?`
		)
		.get(sessionId);
	if (!row) return null;
	if (new Date(row.expires_at).getTime() < Date.now()) {
		deleteSession(sessionId);
		return null;
	}
	return { id: row.id, username: row.username, displayName: row.display_name };
}

export const sessionCookieName = SESSION_COOKIE;
export const sessionCookieMaxAgeSeconds = SESSION_TTL_DAYS * 24 * 60 * 60;

/**
 * Seeds two hardcoded users (parsa, jhineh) if the table is empty.
 * Reads passwords from env (SEED_PASSWORD_PARSA / SEED_PASSWORD_JHINEH);
 * falls back to weak dev defaults with a loud console warning if absent.
 */
export function seedUsersIfEmpty() {
	const count = db.prepare<[], { c: number }>('SELECT COUNT(*) AS c FROM users').get();
	if (count && count.c > 0) return;

	const seedOne = (username: string, displayName: string, envKey: string, devDefault: string) => {
		const password = process.env[envKey];
		const effective = password ?? devDefault;
		if (!password) {
			console.warn(`[seed] ${envKey} not set; using dev default '${devDefault}' for user '${username}'. Set the env var for any non-local deployment.`);
		}
		const { hash, salt } = hashPassword(effective);
		db.prepare(
			'INSERT INTO users (username, display_name, password_hash, password_salt) VALUES (?, ?, ?, ?)'
		).run(username, displayName, hash, salt);
	};

	seedOne('parsa', 'Parsa', 'SEED_PASSWORD_PARSA', 'parsa');
	seedOne('jhineh', 'Jhineh', 'SEED_PASSWORD_JHINEH', 'jhineh');
}
