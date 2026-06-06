const router = require('express').Router();
const bcrypt = require('bcryptjs');
const db = require('../config/db');
const auth = require('../middleware/auth');

router.get('/', auth(['super_admin','admin','faculty']), async (req,res)=>{
  const [rows] = await db.query(`SELECT u.id,u.name,u.email,u.mobile,s.course_id,c.name AS course_name,s.start_date,s.end_date,s.batch_id,s.attendance_percentage,s.fees_compliance,s.assessment_marks,s.faculty_feedback FROM users u LEFT JOIN students s ON u.id=s.user_id LEFT JOIN courses c ON s.course_id=c.id WHERE u.role='student'`);
  res.json(rows);
});

router.get('/me', auth(['student']), async (req,res)=>{
  const [rows] = await db.query(`SELECT u.id,u.name,u.email,u.mobile,s.* ,c.name AS course_name FROM users u LEFT JOIN students s ON u.id=s.user_id LEFT JOIN courses c ON s.course_id=c.id WHERE u.id=?`, [req.user.id]);
  res.json(rows[0]);
});

router.post('/', auth(['super_admin','admin']), async (req,res)=>{
  try {
    const { name,email,mobile,course_id,start_date,end_date } = req.body;
    const hash = await bcrypt.hash('password123', 10);
    const [r] = await db.query('INSERT INTO users(role,name,email,password,mobile) VALUES (?,?,?,?,?)', ['student',name,email,hash,mobile]);
    await db.query('INSERT INTO students(user_id,course_id,start_date,end_date) VALUES (?,?,?,?)', [r.insertId,course_id,start_date,end_date]);
    res.json({ id: r.insertId });
  } catch(e){ res.status(500).json({error:e.message}); }
});

router.put('/:id', auth(['super_admin','admin','faculty']), async (req,res)=>{
  try {
    const { name,email,mobile,course_id,start_date,end_date,attendance_percentage,fees_compliance,assessment_marks,faculty_feedback } = req.body;
    await db.query('UPDATE users SET name=?,email=?,mobile=? WHERE id=?', [name,email,mobile,req.params.id]);
    await db.query(`UPDATE students SET course_id=?,start_date=?,end_date=?,attendance_percentage=?,fees_compliance=?,assessment_marks=?,faculty_feedback=? WHERE user_id=?`,
      [course_id,start_date,end_date,attendance_percentage||0,fees_compliance||'compliant',assessment_marks||0,faculty_feedback||null,req.params.id]);
    res.json({ok:true});
  } catch(e){ res.status(500).json({error:e.message}); }
});

router.delete('/:id', auth(['super_admin','admin']), async (req,res)=>{
  await db.query('DELETE FROM users WHERE id=?', [req.params.id]);
  res.json({ok:true});
});

module.exports = router;
