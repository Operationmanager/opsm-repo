const router = require('express').Router();
const db = require('../config/db');
const auth = require('../middleware/auth');
const { sendMail } = require('../utils/mailer');

router.get('/', auth(['super_admin','admin']), async (_req,res)=>{
  const [r] = await db.query(`SELECT p.*, u.name AS student_name, u.email FROM payments p JOIN users u ON p.student_id=u.id ORDER BY p.due_date`);
  res.json(r);
});
router.get('/me', auth(['student']), async (req,res)=>{
  const [r] = await db.query('SELECT * FROM payments WHERE student_id=?', [req.user.id]);
  res.json(r);
});

// Create payment plan: type=full or emi (auto-generate EMIs)
router.post('/plan', auth(['super_admin','admin']), async (req,res)=>{
  try {
    const { student_id, type, total_amount, num_installments, start_date } = req.body;
    const [[stu]] = await db.query('SELECT s.*, c.duration_months FROM students s JOIN courses c ON s.course_id=c.id WHERE s.user_id=?', [student_id]);
    if (!stu) return res.status(404).json({error:'Student not found'});
    if (type === 'full') {
      await db.query('INSERT INTO payments(student_id,type,amount,due_date,status) VALUES (?,?,?,?,?)',[student_id,'full',total_amount,start_date,'pending']);
    } else {
      const max = stu.duration_months || 6;
      const n = Math.min(Number(num_installments)||max, max);
      const each = (Number(total_amount)/n).toFixed(2);
      const base = new Date(start_date);
      for (let i=0;i<n;i++){
        const d = new Date(base); d.setMonth(d.getMonth()+i);
        await db.query('INSERT INTO payments(student_id,type,amount,due_date,status) VALUES (?,?,?,?,?)',[student_id,'emi',each,d.toISOString().slice(0,10),'pending']);
      }
    }
    res.json({ok:true});
  } catch(e){ res.status(500).json({error:e.message}); }
});

router.put('/:id/pay', auth(['super_admin','admin']), async (req,res)=>{
  const { mode, transaction_id } = req.body;
  await db.query('UPDATE payments SET status=?, mode=?, transaction_id=?, paid_date=CURDATE() WHERE id=?',['paid', mode||'UPI', transaction_id||null, req.params.id]);
  res.json({ok:true});
});

// Mark overdue, return list
router.get('/overdue/list', auth(['super_admin','admin']), async (_req,res)=>{
  await db.query("UPDATE payments SET status='overdue' WHERE status='pending' AND due_date < CURDATE()");
  const [r] = await db.query(`SELECT p.*, u.name AS student_name, u.email, u.mobile FROM payments p JOIN users u ON p.student_id=u.id WHERE p.status='overdue'`);
  res.json(r);
});

router.post('/:id/remind', auth(['super_admin','admin']), async (req,res)=>{
  const [[p]] = await db.query(`SELECT p.*, u.email, u.name FROM payments p JOIN users u ON p.student_id=u.id WHERE p.id=?`,[req.params.id]);
  if (!p) return res.status(404).json({error:'Not found'});
  sendMail(p.email, 'EMI Overdue Reminder', `Hi ${p.name}, your EMI of ₹${p.amount} due on ${p.due_date} is overdue. Please pay immediately.`);
  res.json({ok:true});
});

module.exports = router;
