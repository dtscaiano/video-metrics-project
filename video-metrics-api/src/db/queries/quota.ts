import { getDb } from '../connection.js';

export function getTodayQuotaUsed(): number {
  const db = getDb();
  const today = new Date().toISOString().slice(0, 10); // YYYY-MM-DD
  const row = db.prepare('SELECT units_used FROM quota_usage WHERE date = ?')
    .get(today) as { units_used: number } | undefined;
  return row?.units_used ?? 0;
}

export function addQuotaUsage(units: number): void {
  const db = getDb();
  const today = new Date().toISOString().slice(0, 10);
  db.prepare(`
    INSERT INTO quota_usage (date, units_used)
    VALUES (?, ?)
    ON CONFLICT(date) DO UPDATE SET units_used = units_used + excluded.units_used
  `).run(today, units);
}