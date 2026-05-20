const bcrypt = require('bcryptjs');
const { sql, initDB } = require('../../lib/db');
const { signToken } = require('../../lib/auth');
const { handleCors } = require('../../lib/cors');

module.exports = async function handler(req, res) {
  if (handleCors(req, res)) return;
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  await initDB();
  const { name, email, password, role } = req.body;
  if (!name || !email || !password) return res.status(400).json({ error: 'All fields required' });
  const hash = bcrypt.hashSync(password, 10);
  const assignedRole = role === 'admin' ? 'admin' : 'member';
  try {
    const result = await sql`
      INSERT INTO users (name, email, password, role) VALUES (${name}, ${email}, ${hash}, ${assignedRole})
      RETURNING id, name, email, role
    `;
    const user = result.rows[0];
    const token = signToken({ id: user.id, email: user.email, role: user.role });
    res.json({ token, user });
  } catch (e) {
    if (e.message.includes('unique') || e.message.includes('duplicate')) return res.status(400).json({ error: 'Email already exists' });
    console.error(e);
    res.status(500).json({ error: 'Server error' });
  }
};
