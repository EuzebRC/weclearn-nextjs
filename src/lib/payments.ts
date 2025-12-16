import { getDb } from './db';

export function isPaymentsActive(): boolean {
  const db = getDb();
  const row = db
    .prepare(`SELECT id FROM payment_providers WHERE enabled = 1 AND is_active = 1 LIMIT 1`)
    .get() as any;
  return !!row?.id;
}
