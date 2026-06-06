const router = require('express').Router();
const db = require('../config/db');
const auth = require('../middleware/auth');
router.post('/', auth(['student']), async (req,res)=>{
  const {faculty_satisfaction,course_satisfaction,classroom_satisfaction}=req.body;
  await db.query('INSERT INTO feedback(student_id,faculty_satisfaction,course_satisfaction,classroom_satisfaction) VALUES (?,?,?,?)',
    [req.user.id,faculty_satisfaction,course_satisfaction,classroom_satisfaction]);
  res.json({ok:true});
});
router.get('/', auth(['super_admin','admin']), async (_req,res)=>{
  const [r]=await db.query('SELECT f.*, u.name FROM feedback f JOIN users u ON f.student_id=u.id ORDER BY f.created_at DESC');
  res.json(r);
});
module.exports=router;
