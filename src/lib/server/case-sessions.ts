import { db } from './db';

export type CaseSession = {
	id: number;
	case_id: number;
	occurred_at: string;
	duration_minutes: number;
	modality: string;
	location: string | null;
	present_persons: string | null;
	notes: string | null;
	created_at: string;
	created_by: number;
};

export type CaseSessionListRow = Pick<
	CaseSession,
	'id' | 'occurred_at' | 'duration_minutes' | 'modality'
>;

export const MODALITIES = ['Hausbesuch', 'Persönlich', 'Telefonisch', 'Online'] as const;
export type Modality = (typeof MODALITIES)[number];

export function listSessionsForCase(caseId: number): CaseSessionListRow[] {
	return db
		.prepare<number, CaseSessionListRow>(
			`SELECT id, occurred_at, duration_minutes, modality
			 FROM case_sessions
			 WHERE case_id = ?
			 ORDER BY occurred_at DESC`
		)
		.all(caseId);
}

export function getSession(id: number): CaseSession | undefined {
	return db
		.prepare<number, CaseSession>(
			`SELECT id, case_id, occurred_at, duration_minutes, modality, location, present_persons, notes, created_at, created_by
			 FROM case_sessions WHERE id = ?`
		)
		.get(id);
}

export type CreateSessionInput = {
	case_id: number;
	occurred_at: string;
	duration_minutes: number;
	modality: string;
	location: string | null;
	present_persons: string | null;
	notes: string | null;
	created_by: number;
};

export function createSession(input: CreateSessionInput): number {
	const result = db
		.prepare(
			`INSERT INTO case_sessions
			 (case_id, occurred_at, duration_minutes, modality, location, present_persons, notes, created_by)
			 VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
		)
		.run(
			input.case_id,
			input.occurred_at,
			input.duration_minutes,
			input.modality,
			input.location,
			input.present_persons,
			input.notes,
			input.created_by
		);
	return Number(result.lastInsertRowid);
}
