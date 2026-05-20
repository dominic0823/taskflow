const { sql, initDB } = require('../../lib/db');
const { requireAuth } = require('../../lib/auth');
const { handleCors } = require('../../lib/cors');

module.exports = async function handler(req, res) {
  if (handleCors(req, res)) return;
  await initDB();
  const user = requireAuth(req, res);
  if (!user) return;
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
  const result = await sql`SELECT id, name, email, role, created_at FROM users WHERE id = ${user.id}`;
  res.json(result.rows[0]);
};
