const router = require('express').Router();
const bcrypt = require('bcryptjs');
const db = require('../config/db');
const auth = require('../middleware/auth');

router.get('/', auth(['super_admin','admin','faculty']), async (req,res)=>{
  const [rows] = await db.query(`SELECT u.id,u.name,u.email,u.mobile,f.skills,f.students_completed,f.tasks_completed,f.students_placed,f.attendance_in,f.attendance_out FROM users u LEFT JOIN faculty f ON u.id=f.user_id WHERE u.role='faculty'`);
  res.json(rows);
});

router.post('/', auth(['super_admin']), async (req,res)=>{
  try {
    const { name,email,password,mobile,skills } = req.body;
    const hash = await bcrypt.hash(password || 'password123', 10);
    const [r] = await db.query('INSERT INTO users(role,name,email,password,mobile) VALUES (?,?,?,?,?)', ['faculty',name,email,hash,mobile]);
    await db.query('INSERT INTO faculty(user_id,skills) VALUES (?,?)', [r.insertId, skills||'']);
    res.json({ id: r.insertId });
  } catch(e){ res.status(500).json({error:e.message}); }
});

router.put('/:id', auth(['super_admin']), async (req,res)=>{
  try {
    const { name,email,mobile,skills,students_completed,tasks_completed,students_placed,attendance_in,attendance_out } = req.body;
    await db.query('UPDATE users SET name=?,email=?,mobile=? WHERE id=?', [name,email,mobile,req.params.id]);
    await db.query(`UPDATE faculty SET skills=?,students_completed=?,tasks_completed=?,students_placed=?,attendance_in=?,attendance_out=? WHERE user_id=?`,
      [skills,students_completed||0,tasks_completed||0,students_placed||0,attendance_in||null,attendance_out||null,req.params.id]);
    res.json({ ok: true });
  } catch(e){ res.status(500).json({error:e.message}); }
});

router.delete('/:id', auth(['super_admin']), async (req,res)=>{
  await db.query('DELETE FROM users WHERE id=?', [req.params.id]);
  res.json({ ok: true });
});

module.exports = router;
