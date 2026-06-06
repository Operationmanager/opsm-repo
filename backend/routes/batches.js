const router = require('express').Router();
const db = require('../config/db');
const auth = require('../middleware/auth');
const { sendMail } = require('../utils/mailer');

router.get('/', auth(), async (_req,res)=>{
  const [r] = await db.query(`SELECT b.*, c.name AS course_name, u.name AS faculty_name,
    (SELECT COUNT(*) FROM students s WHERE s.batch_id=b.id) AS enrolled FROM batches b
    LEFT JOIN courses c ON b.course_id=c.id LEFT JOIN users u ON b.faculty_id=u.id`);
  res.json(r);
});
router.post('/', auth(['super_admin','admin']), async (req,res)=>{
  const {name,timing,type,course_id,faculty_id,capacity,start_date,end_date,status,remarks}=req.body;
  const [r]=await db.query(`INSERT INTO batches(name,timing,type,course_id,faculty_id,capacity,start_date,end_date,status,remarks) VALUES (?,?,?,?,?,?,?,?,?,?)`,
    [name,timing,type,course_id,faculty_id,capacity||10,start_date,end_date,status||'active',remarks||null]);
  res.json({id:r.insertId});
});
router.put('/:id', auth(['super_admin','admin']), async (req,res)=>{
  const {name,timing,type,course_id,faculty_id,capacity,start_date,end_date,status,remarks}=req.body;
  await db.query(`UPDATE batches SET name=?,timing=?,type=?,course_id=?,faculty_id=?,capacity=?,start_date=?,end_date=?,status=?,remarks=? WHERE id=?`,
    [name,timing,type,course_id,faculty_id,capacity,start_date,end_date,status,remarks,req.params.id]);
  res.json({ok:true});
});
router.delete('/:id', auth(['super_admin','admin']), async (req,res)=>{
  await db.query('DELETE FROM batches WHERE id=?', [req.params.id]); res.json({ok:true});
});

// Allocate student to batch (capacity check + notify)
router.post('/:id/allocate', auth(['super_admin','admin']), async (req,res)=>{
  try {
    const batchId = req.params.id;
    const { student_id } = req.body;
    const [[batch]] = await db.query('SELECT b.*, u.email AS faculty_email FROM batches b LEFT JOIN users u ON b.faculty_id=u.id WHERE b.id=?', [batchId]);
    if (!batch) return res.status(404).json({error:'Batch not found'});
    const [[c]] = await db.query('SELECT COUNT(*) AS cnt FROM students WHERE batch_id=?', [batchId]);
    if (c.cnt >= (batch.capacity||10)) return res.status(400).json({error:'Batch capacity full'});
    await db.query('UPDATE students SET batch_id=? WHERE user_id=?', [batchId, student_id]);
    const [[stu]] = await db.query('SELECT email,name FROM users WHERE id=?', [student_id]);
    await db.query('INSERT INTO batch_allocation_requests(student_id,batch_id,status,notified) VALUES (?,?,?,?)',[student_id,batchId,'approved',true]);
    if (stu) sendMail(stu.email, 'Batch Allocated', `Hi ${stu.name}, you've been allocated to batch ${batch.name}.`);
    if (batch.faculty_email) sendMail(batch.faculty_email, 'New Student in Batch', `Student ${stu?.name} added to ${batch.name}.`);
    res.json({ok:true});
  } catch(e){ res.status(500).json({error:e.message}); }
});

module.exports = router;
