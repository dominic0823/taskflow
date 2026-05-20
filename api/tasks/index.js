const { sql, initDB } = require('../../lib/db');
const { requireAuth } = require('../../lib/auth');
const { handleCors } = require('../../lib/cors');

module.exports = async function handler(req, res) {
  if (handleCors(req, res)) return;
  await initDB();
  const user = requireAuth(req, res);
  if (!user) return;

  if (req.method === 'POST') {
    const { title, description, status, priority, project_id, assignee_id, due_date } = req.body;
    if (!title || !project_id) return res.status(400).json({ error: 'Title and project required' });
    const memberRes = await sql`SELECT * FROM project_members WHERE project_id = ${project_id} AND user_id = ${user.id}`;
    const pRes = await sql`SELECT * FROM projects WHERE id = ${project_id}`;
    const project = pRes.rows[0];
    if (!memberRes.rows.length && project?.owner_id !== user.id) return res.status(403).json({ error: 'Access denied' });
    const result = await sql`
      INSERT INTO tasks (title, description, status, priority, project_id, assignee_id, creator_id, due_date)
      VALUES (${title}, ${description || ''}, ${status || 'todo'}, ${priority || 'medium'}, ${project_id}, ${assignee_id || null}, ${user.id}, ${due_date || null})
      RETURNING *
    `;
    const task = result.rows[0];
    const enriched = await sql`
      SELECT t.*, u.name as assignee_name, c.name as creator_name
      FROM tasks t LEFT JOIN users u ON t.assignee_id = u.id
      LEFT JOIN users c ON t.creator_id = c.id WHERE t.id = ${task.id}
    `;
    return res.json(enriched.rows[0]);
  }

  res.status(405).json({ error: 'Method not allowed' });
};
