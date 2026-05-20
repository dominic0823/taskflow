const { sql, initDB } = require('../../lib/db');
const { requireAuth } = require('../../lib/auth');
const { handleCors } = require('../../lib/cors');

module.exports = async function handler(req, res) {
  if (handleCors(req, res)) return;
  await initDB();
  const user = requireAuth(req, res);
  if (!user) return;
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

  const totalRes = await sql`SELECT COUNT(*) as count FROM tasks WHERE assignee_id = ${user.id} OR creator_id = ${user.id}`;
  const byStatusRes = await sql`SELECT status, COUNT(*) as count FROM tasks WHERE assignee_id = ${user.id} OR creator_id = ${user.id} GROUP BY status`;
  const overdueRes = await sql`SELECT COUNT(*) as count FROM tasks WHERE (assignee_id = ${user.id} OR creator_id = ${user.id}) AND due_date < NOW()::date::text AND status != 'done'`;
  const projectsRes = await sql`SELECT COUNT(*) as count FROM projects WHERE owner_id = ${user.id} OR id IN (SELECT project_id FROM project_members WHERE user_id = ${user.id})`;

  res.json({
    totalTasks: parseInt(totalRes.rows[0].count),
    byStatus: byStatusRes.rows,
    overdue: parseInt(overdueRes.rows[0].count),
    projects: parseInt(projectsRes.rows[0].count)
  });
};
