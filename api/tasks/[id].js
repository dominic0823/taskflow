const { sql, initDB } = require('../../lib/db');
const { requireAuth } = require('../../lib/auth');
const { handleCors } = require('../../lib/cors');

module.exports = async function handler(req, res) {
  if (handleCors(req, res)) return;
  await initDB();
  const user = requireAuth(req, res);
  if (!user) return;
  const { id } = req.query;

  const tRes = await sql`SELECT * FROM tasks WHERE id = ${id}`;
  const task = tRes.rows[0];
  if (!task) return res.status(404).json({ error: 'Not found' });

  const pRes = await sql`SELECT * FROM projects WHERE id = ${task.project_id}`;
  const project = pRes.rows[0];
  const memberRes = await sql`SELECT * FROM project_members WHERE project_id = ${task.project_id} AND user_id = ${user.id}`;
  const isMember = memberRes.rows.length > 0;
  if (!isMember && project?.owner_id !== user.id) return res.status(403).json({ error: 'Access denied' });

  if (req.method === 'PUT') {
    const { title, description, status, priority, assignee_id, due_date } = req.body;
    await sql`
      UPDATE tasks SET
        title = ${title ?? task.title},
        description = ${description ?? task.description},
        status = ${status ?? task.status},
        priority = ${priority ?? task.priority},
        assignee_id = ${assignee_id !== undefined ? (assignee_id || null) : task.assignee_id},
        due_date = ${due_date !== undefined ? (due_date || null) : task.due_date},
        updated_at = NOW()
      WHERE id = ${id}
    `;
    const updated = await sql`
      SELECT t.*, u.name as assignee_name, c.name as creator_name
      FROM tasks t LEFT JOIN users u ON t.assignee_id = u.id
      LEFT JOIN users c ON t.creator_id = c.id WHERE t.id = ${id}
    `;
    return res.json(updated.rows[0]);
  }

  if (req.method === 'DELETE') {
    if (task.creator_id !== user.id && project?.owner_id !== user.id && user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied' });
    }
    await sql`DELETE FROM tasks WHERE id = ${id}`;
    return res.json({ message: 'Deleted' });
  }

  res.status(405).json({ error: 'Method not allowed' });
};
