const router = require('express').Router();
const db = require('../config/db');
const auth = require('../middleware/auth');

router.post('/', auth(['faculty','admin','super_admin']), async (req,res)=>{
  const { student_id, batch_id, date, status, hours_completed } = req.body;
  await db.query('INSERT INTO attendance(student_id,batch_id,date,status,hours_completed) VALUES (?,?,?,?,?)',
    [student_id,batch_id,date,status,hours_completed||0]);
  // recompute %
  const [[s]] = await db.query('SELECT COUNT(*) AS total, SUM(status="present") AS present FROM attendance WHERE student_id=?',[student_id]);
  const pct = s.total ? (s.present/s.total*100).toFixed(2) : 0;
  await db.query('UPDATE students SET attendance_percentage=? WHERE user_id=?',[pct,student_id]);
  res.json({ok:true, attendance_percentage: pct});
});

router.get('/student/:id', auth(), async (req,res)=>{
  const [r] = await db.query('SELECT * FROM attendance WHERE student_id=? ORDER BY date',[req.params.id]);
  res.json(r);
});

router.get('/batch/:id', auth(), async (req,res)=>{
  const [r] = await db.query(`SELECT a.*, u.name FROM attendance a JOIN users u ON a.student_id=u.id WHERE batch_id=? ORDER BY date`,[req.params.id]);
  res.json(r);
});

module.exports = router;
