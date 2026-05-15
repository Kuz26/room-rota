const JSON_HEADERS = {
  'content-type': 'application/json',
  'cache-control': 'no-store'
};

const WEEK_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: JSON_HEADERS });
}

function text(message, status) {
  return new Response(message, { status, headers: { 'content-type': 'text/plain; charset=utf-8' } });
}

async function ensureSchema(db) {
  await db.prepare(`
    CREATE TABLE IF NOT EXISTS rota_weeks (
      week_start TEXT PRIMARY KEY,
      entries TEXT NOT NULL DEFAULT '{}',
      notes TEXT NOT NULL DEFAULT '',
      updated_at TEXT NOT NULL,
      updated_by TEXT
    )
  `).run();
}

function getAdminEmail(request) {
  return request.headers.get('cf-access-authenticated-user-email') || '';
}

function isAllowedAdmin(email, env) {
  if (!email && env.ADMIN_BYPASS !== 'true') return false;
  const allowed = (env.ADMIN_EMAILS || '').split(',').map(item => item.trim().toLowerCase()).filter(Boolean);
  return allowed.length === 0 || allowed.includes(email.toLowerCase());
}

function parseEntries(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  return Object.fromEntries(
    Object.entries(value).map(([key, cell]) => [String(key), String(cell).slice(0, 80)])
  );
}

export async function onRequestGet({ env, params }) {
  const week = params.week;
  if (!WEEK_PATTERN.test(week)) return text('Invalid week', 400);
  if (!env.DB) return text('D1 binding DB is missing', 500);

  await ensureSchema(env.DB);
  const row = await env.DB
    .prepare('SELECT week_start, entries, notes, updated_at, updated_by FROM rota_weeks WHERE week_start = ?')
    .bind(week)
    .first();

  if (!row) {
    return json({ weekStart: week, entries: {}, notes: '', updatedAt: null, updatedBy: null });
  }

  return json({
    weekStart: row.week_start,
    entries: JSON.parse(row.entries || '{}'),
    notes: row.notes || '',
    updatedAt: row.updated_at,
    updatedBy: row.updated_by || null
  });
}

export async function onRequestPut({ request, env, params }) {
  const week = params.week;
  if (!WEEK_PATTERN.test(week)) return text('Invalid week', 400);
  if (!env.DB) return text('D1 binding DB is missing', 500);

  const email = getAdminEmail(request);
  if (!isAllowedAdmin(email, env)) return text('Unauthorized admin edit', 401);

  let payload;
  try {
    payload = await request.json();
  } catch (error) {
    return text('Invalid JSON body', 400);
  }

  const entries = parseEntries(payload.entries);
  const notes = String(payload.notes || '').slice(0, 4000);
  const updatedAt = new Date().toISOString();

  await ensureSchema(env.DB);
  await env.DB
    .prepare(`
      INSERT INTO rota_weeks (week_start, entries, notes, updated_at, updated_by)
      VALUES (?, ?, ?, ?, ?)
      ON CONFLICT(week_start) DO UPDATE SET
        entries = excluded.entries,
        notes = excluded.notes,
        updated_at = excluded.updated_at,
        updated_by = excluded.updated_by
    `)
    .bind(week, JSON.stringify(entries), notes, updatedAt, email || 'local-admin')
    .run();

  return json({ weekStart: week, entries, notes, updatedAt, updatedBy: email || 'local-admin' });
}
