import { Client } from 'pg';
import { readdir, readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';

const db = new Client({ connectionString: process.env.DATABASE_URL });
await db.connect();
try {
	await db.query('BEGIN');
	await db.query('SELECT pg_advisory_xact_lock(7631241)');
	await db.query(
		'CREATE TABLE IF NOT EXISTS _migrations(name text PRIMARY KEY, checksum text NOT NULL, applied_at timestamptz DEFAULT now())',
	);

	const folder = new URL('./migrations/', import.meta.url);

	for (const name of (await readdir(folder)).filter((f) => f.endsWith('.sql')).sort()) {
		const sql = (await readFile(new URL(name, folder), 'utf8')).replaceAll('\r\n', '\n');
		const checksum = createHash('sha256').update(sql).digest('hex');

		const {
			rows: [done],
		} = await db.query('SELECT checksum FROM _migrations WHERE name=$1', [name]);

		if (done && done.checksum !== checksum) {
			throw Error('Migration changed: ' + name);
		}

		if (done) {
			continue;
		}

		await db.query(sql);
		await db.query('INSERT INTO _migrations(name, checksum) VALUES($1,$2)', [name, checksum]);

		console.log('Applied', name);
	}

	await db.query('COMMIT');
} catch (error) {
	await db.query('ROLLBACK');
	throw error;
} finally {
	await db.end();
}
