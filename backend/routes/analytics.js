const router = require('express').Router();
const db = require('../config/db');
const auth = require('../middleware/auth');

router.get('/overview', auth(['super_admin','admin','faculty']), async (req,res)=>{
  try {
    const [outstanding] = await db.query(`SELECT u.name AS student, SUM(p.amount) AS amount FROM payments p JOIN users u ON p.student_id=u.id WHERE p.status IN ('pending','overdue') GROUP BY p.student_id`);
    const [attendanceDev] = await db.query(`SELECT u.name AS student, s.attendance_percentage AS pct FROM students s JOIN users u ON s.user_id=u.id`);
    const [batchAvail] = await db.query(`SELECT b.name AS batch, b.capacity, (SELECT COUNT(*) FROM students s WHERE s.batch_id=b.id) AS enrolled FROM batches b`);
    const [trending] = await db.query(`SELECT c.name AS course, COUNT(s.user_id) AS enrolled FROM courses c LEFT JOIN students s ON c.id=s.course_id GROUP BY c.id ORDER BY enrolled DESC`);
    const [overdueCount] = await db.query(`SELECT COUNT(*) AS cnt FROM payments WHERE status='overdue'`);
    const [topScorers] = await db.query(`SELECT u.name, s.assessment_marks FROM students s JOIN users u ON s.user_id=u.id ORDER BY s.assessment_marks DESC LIMIT 5`);
    const [topAttenders] = await db.query(`SELECT u.name, s.attendance_percentage FROM students s JOIN users u ON s.user_id=u.id ORDER BY s.attendance_percentage DESC LIMIT 5`);
    res.json({outstanding,attendanceDev,batchAvail,trending,overdueCount:overdueCount[0].cnt,topScorers,topAttenders});
  } catch(e){ res.status(500).json({error:e.message}); }
});

router.get('/faculty-stats', auth(['faculty','super_admin','admin']), async (req,res)=>{
  const fid = req.user.role==='faculty' ? req.user.id : req.query.faculty_id;
  const [batches] = await db.query('SELECT COUNT(*) AS cnt FROM batches WHERE faculty_id=?',[fid]);
  const [students] = await db.query(`SELECT
    SUM(CASE WHEN b.status='active' THEN 1 ELSE 0 END) AS active,
    SUM(CASE WHEN b.status='progress' THEN 1 ELSE 0 END) AS progress,
    SUM(CASE WHEN b.status='extended' THEN 1 ELSE 0 END) AS extended
    FROM students s JOIN batches b ON s.batch_id=b.id WHERE b.faculty_id=?`,[fid]);
  const [[fac]] = await db.query('SELECT students_placed FROM faculty WHERE user_id=?',[fid]);
  res.json({batches:batches[0].cnt, students:students[0], placed: fac?.students_placed||0});
});

module.exports = router;
