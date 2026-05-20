const { sql, initDB } = require('../../../lib/db');
const { requireAuth } = require('../../../lib/auth');
const { handleCors } = require('../../../lib/cors');

module.exports = async function handler(req, res) {
  if (handleCors(req, res)) return;
  await initDB();
  const user = requireAuth(req, res);
  if (!user) return;
  const { id } = req.query;

  const pRes = await sql`SELECT * FROM projects WHERE id = ${id}`;
  const project = pRes.rows[0];
  if (!project) return res.status(404).json({ error: 'Not found' });
  if (project.owner_id !== user.id && user.role !== 'admin') return res.status(403).json({ error: 'Access denied' });

  if (req.method === 'POST') {
    const { email, role } = req.body;
    const uRes = await sql`SELECT * FROM users WHERE email = ${email}`;
    const target = uRes.rows[0];
    if (!target) return res.status(404).json({ error: 'User not found' });
    try {
      await sql`INSERT INTO project_members (project_id, user_id, role) VALUES (${id}, ${target.id}, ${role || 'member'})`;
      return res.json({ message: 'Member added' });
    } catch {
      return res.status(400).json({ error: 'Already a member' });
    }
  }

  if (req.method === 'DELETE') {
    const { userId } = req.body;
    await sql`DELETE FROM project_members WHERE project_id = ${id} AND user_id = ${userId}`;
    return res.json({ message: 'Member removed' });
  }

  res.status(405).json({ error: 'Method not allowed' });
};
