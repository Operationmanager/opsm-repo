const router = require('express').Router();
const db = require('../config/db');
const auth = require('../middleware/auth');
router.get('/student/:id', auth(), async (req,res)=>{
  const [r]=await db.query('SELECT * FROM assessments WHERE student_id=? ORDER BY date',[req.params.id]);
  res.json(r);
});
router.get('/me', auth(['student']), async (req,res)=>{
  const [r]=await db.query('SELECT * FROM assessments WHERE student_id=? ORDER BY date',[req.user.id]);
  res.json(r);
});
router.post('/', auth(['faculty','admin','super_admin']), async (req,res)=>{
  const {student_id,date,marks,feedback}=req.body;
  await db.query('INSERT INTO assessments(student_id,date,marks,feedback) VALUES (?,?,?,?)',[student_id,date,marks,feedback]);
  const [[avg]] = await db.query('SELECT AVG(marks) AS m FROM assessments WHERE student_id=?',[student_id]);
  await db.query('UPDATE students SET assessment_marks=? WHERE user_id=?',[avg.m||0,student_id]);
  res.json({ok:true});
});
module.exports=router;
