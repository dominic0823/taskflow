const { sql, initDB } = require('../../lib/db');
const { requireAuth } = require('../../lib/auth');
const { handleCors } = require('../../lib/cors');

module.exports = async function handler(req, res) {
  if (handleCors(req, res)) return;
  await initDB();
  const user = requireAuth(req, res);
  if (!user) return;

  if (req.method === 'GET') {
    const result = await sql`
      SELECT p.*, u.name as owner_name,
        (SELECT COUNT(*) FROM tasks t WHERE t.project_id = p.id) as task_count,
        (SELECT COUNT(*) FROM project_members pm WHERE pm.project_id = p.id) as member_count
      FROM projects p JOIN users u ON p.owner_id = u.id
      WHERE p.owner_id = ${user.id}
         OR p.id IN (SELECT project_id FROM project_members WHERE user_id = ${user.id})
      ORDER BY p.created_at DESC
    `;
    return res.json(result.rows);
  }

  if (req.method === 'POST') {
    const { name, description } = req.body;
    if (!name) return res.status(400).json({ error: 'Project name required' });
    const result = await sql`
      INSERT INTO projects (name, description, owner_id) VALUES (${name}, ${description || ''}, ${user.id})
      RETURNING *
    `;
    const project = result.rows[0];
    await sql`INSERT INTO project_members (project_id, user_id, role) VALUES (${project.id}, ${user.id}, 'admin') ON CONFLICT DO NOTHING`;
    return res.json(project);
  }

  res.status(405).json({ error: 'Method not allowed' });
};
