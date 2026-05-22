import { db } from './db';
import type { Case } from './cases';
import type { CaseSession } from './case-sessions';

const dateFmt = new Intl.DateTimeFormat('de-DE', {
	day: '2-digit',
	month: '2-digit',
	year: 'numeric'
});
const dateTimeFmt = new Intl.DateTimeFormat('de-DE', {
	day: '2-digit',
	month: '2-digit',
	year: 'numeric',
	hour: '2-digit',
	minute: '2-digit'
});

function fmtDate(iso: string) {
	const d = new Date(iso);
	return Number.isNaN(d.getTime()) ? iso : dateFmt.format(d);
}

function fmtDateTime(iso: string) {
	const d = new Date(iso);
	return Number.isNaN(d.getTime()) ? iso : dateTimeFmt.format(d);
}

export function listSessionsForExport(caseId: number): CaseSession[] {
	return db
		.prepare<number, CaseSession>(
			`SELECT id, case_id, occurred_at, duration_minutes, modality, location, present_persons, notes, created_at, created_by
			 FROM case_sessions
			 WHERE case_id = ?
			 ORDER BY occurred_at ASC`
		)
		.all(caseId);
}

export function buildCaseMarkdown(c: Case, sessions: CaseSession[]): string {
	const lines: string[] = [];

	lines.push(`# ${c.name}`);
	lines.push('');
	lines.push(`- **Auftragsart:** ${c.assignment_type}`);
	lines.push(`- **Beginn:** ${fmtDate(c.start_date)}`);
	if (c.jugendamt_contact) {
		lines.push(`- **Ansprechpartner Jugendamt:** ${c.jugendamt_contact}`);
	}
	lines.push('');

	if (c.hilfeplan_goals) {
		lines.push('## Hilfeplan-Ziele');
		lines.push('');
		lines.push(c.hilfeplan_goals);
		lines.push('');
	}

	lines.push('## Sitzungen');
	lines.push('');

	if (sessions.length === 0) {
		lines.push('_Keine Sitzungen erfasst._');
		lines.push('');
	} else {
		sessions.forEach((s, i) => {
			lines.push(`### ${fmtDateTime(s.occurred_at)} — ${s.modality} · ${s.duration_minutes} min`);
			lines.push('');
			if (s.location) lines.push(`- **Ort:** ${s.location}`);
			if (s.present_persons) lines.push(`- **Anwesend:** ${s.present_persons}`);
			if (s.location || s.present_persons) lines.push('');
			if (s.notes) {
				lines.push(s.notes);
				lines.push('');
			}
			if (i < sessions.length - 1) {
				lines.push('---');
				lines.push('');
			}
		});
	}

	return lines.join('\n');
}

export function exportFilename(c: Case): string {
	const slug = c.name
		.toLowerCase()
		.replace(/ä/g, 'ae')
		.replace(/ö/g, 'oe')
		.replace(/ü/g, 'ue')
		.replace(/ß/g, 'ss')
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '');
	const today = new Date().toISOString().slice(0, 10);
	return `${slug || 'fall'}-${today}.md`;
}
