import { db } from './db';

export type Case = {
	id: number;
	name: string;
	assignment_type: string;
	start_date: string;
	jugendamt_contact: string | null;
	hilfeplan_goals: string | null;
	created_at: string;
	created_by: number;
};

export type CaseListRow = Pick<Case, 'id' | 'name' | 'assignment_type' | 'start_date'>;

export const ASSIGNMENT_TYPES = [
	'Erziehungsbeistand',
	'SPFH',
	'Begleiteter Umgang',
	'Sonstige'
] as const;

export function listCases(): CaseListRow[] {
	return db
		.prepare<[], CaseListRow>(
			'SELECT id, name, assignment_type, start_date FROM cases ORDER BY created_at DESC'
		)
		.all();
}

export function getCase(id: number): Case | undefined {
	return db
		.prepare<number, Case>(
			`SELECT id, name, assignment_type, start_date, jugendamt_contact, hilfeplan_goals, created_at, created_by
			 FROM cases WHERE id = ?`
		)
		.get(id);
}

export type CreateCaseInput = {
	name: string;
	assignment_type: string;
	start_date: string;
	jugendamt_contact: string | null;
	hilfeplan_goals: string | null;
	created_by: number;
};

export function createCase(input: CreateCaseInput): number {
	const result = db
		.prepare(
			`INSERT INTO cases (name, assignment_type, start_date, jugendamt_contact, hilfeplan_goals, created_by)
			 VALUES (?, ?, ?, ?, ?, ?)`
		)
		.run(
			input.name,
			input.assignment_type,
			input.start_date,
			input.jugendamt_contact,
			input.hilfeplan_goals,
			input.created_by
		);
	return Number(result.lastInsertRowid);
}
