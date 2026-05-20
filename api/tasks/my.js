const { sql, initDB } = require('../../lib/db');
const { requireAuth } = require('../../lib/auth');
const { handleCors } = require('../../lib/cors');

module.exports = async function handler(req, res) {
  if (handleCors(req, res)) return;
  await initDB();
  const user = requireAuth(req, res);
  if (!user) return;
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
  const result = await sql`
    SELECT t.*, p.name as project_name, u.name as assignee_name
    FROM tasks t LEFT JOIN projects p ON t.project_id = p.id
    LEFT JOIN users u ON t.assignee_id = u.id
    WHERE t.assignee_id = ${user.id} OR t.creator_id = ${user.id}
    ORDER BY t.due_date ASC NULLS LAST, t.created_at DESC
  `;
  res.json(result.rows);
};
