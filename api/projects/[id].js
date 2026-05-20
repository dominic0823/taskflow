const { sql, initDB } = require('../../lib/db');
const { requireAuth } = require('../../lib/auth');
const { handleCors } = require('../../lib/cors');

module.exports = async function handler(req, res) {
  if (handleCors(req, res)) return;
  await initDB();
  const user = requireAuth(req, res);
  if (!user) return;
  const { id } = req.query;

  const pRes = await sql`SELECT p.*, u.name as owner_name FROM projects p JOIN users u ON p.owner_id = u.id WHERE p.id = ${id}`;
  const project = pRes.rows[0];
  if (!project) return res.status(404).json({ error: 'Not found' });

  const memberRes = await sql`SELECT * FROM project_members WHERE project_id = ${id} AND user_id = ${user.id}`;
  const isMember = memberRes.rows.length > 0;
  const isOwner = project.owner_id === user.id;
  const isAdmin = user.role === 'admin';

  if (!isMember && !isOwner) return res.status(403).json({ error: 'Access denied' });

  if (req.method === 'GET') {
    const members = await sql`
      SELECT u.id, u.name, u.email, pm.role FROM project_members pm
      JOIN users u ON pm.user_id = u.id WHERE pm.project_id = ${id}
    `;
    return res.json({ ...project, members: members.rows });
  }

  if (req.method === 'PUT') {
    if (!isOwner && !isAdmin) return res.status(403).json({ error: 'Access denied' });
    const { name, description } = req.body;
    const result = await sql`
      UPDATE projects SET name = ${name || project.name}, description = ${description ?? project.description}
      WHERE id = ${id} RETURNING *
    `;
    return res.json(result.rows[0]);
  }

  if (req.method === 'DELETE') {
    if (!isOwner && !isAdmin) return res.status(403).json({ error: 'Access denied' });
    await sql`DELETE FROM projects WHERE id = ${id}`;
    return res.json({ message: 'Deleted' });
  }

  res.status(405).json({ error: 'Method not allowed' });
};
