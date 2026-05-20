const { sql, initDB } = require('../../../lib/db');
const { requireAuth } = require('../../../lib/auth');
const { handleCors } = require('../../../lib/cors');

module.exports = async function handler(req, res) {
  if (handleCors(req, res)) return;
  await initDB();
  const user = requireAuth(req, res);
  if (!user) return;
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
  const { projectId, status, priority } = req.query;

  let query = `
    SELECT t.*, u.name as assignee_name, c.name as creator_name
    FROM tasks t
    LEFT JOIN users u ON t.assignee_id = u.id
    LEFT JOIN users c ON t.creator_id = c.id
    WHERE t.project_id = ${projectId}
  `;
  if (status) query += ` AND t.status = '${status}'`;
  if (priority) query += ` AND t.priority = '${priority}'`;
  query += ' ORDER BY t.created_at DESC';

  const result = await sql.query(query);
  res.json(result.rows);
};
