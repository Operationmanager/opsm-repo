const router = require('express').Router();
const db = require('../config/db');
const auth = require('../middleware/auth');
const multer = require('multer');
const XLSX = require('xlsx');
const upload = multer({ storage: multer.memoryStorage() });

router.get('/', auth(), async (req,res)=>{
  const { batch_id } = req.query;
  const [r] = await db.query('SELECT * FROM daily_logs' + (batch_id?' WHERE batch_id=?':'') + ' ORDER BY date DESC', batch_id?[batch_id]:[]);
  res.json(r);
});
router.post('/', auth(['faculty','admin','super_admin']), async (req,res)=>{
  const {batch_id,date,day_number,topics}=req.body;
  await db.query('INSERT INTO daily_logs(batch_id,date,day_number,topics) VALUES (?,?,?,?)',[batch_id,date,day_number,topics]);
  res.json({ok:true});
});
router.post('/compare', auth(['faculty']), upload.single('file'), async (req,res)=>{
  try {
    const wb = XLSX.read(req.file.buffer, { type:'buffer' });
    const sheet = wb.Sheets[wb.SheetNames[0]];
    const plan = XLSX.utils.sheet_to_json(sheet); // [{day_number,topics}]
    const batch_id = req.body.batch_id;
    const [actual] = await db.query('SELECT day_number,topics FROM daily_logs WHERE batch_id=?', [batch_id]);
    const map = new Map(actual.map(a=>[String(a.day_number), a.topics]));
    const result = plan.map(p=>({day:p.day_number, planned:p.topics, actual: map.get(String(p.day_number))||'NOT COVERED', match: (map.get(String(p.day_number))||'').toLowerCase().includes(String(p.topics||'').toLowerCase().slice(0,10))}));
    res.json(result);
  } catch(e){ res.status(500).json({error:e.message}); }
});
module.exports = router;
