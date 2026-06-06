const router = require('express').Router();
const db = require('../config/db');
const auth = require('../middleware/auth');
router.get('/me', auth(['faculty']), async (req,res)=>{
  const [r]=await db.query('SELECT * FROM skills WHERE faculty_id=?',[req.user.id]); res.json(r);
});
router.get('/faculty/:id', auth(), async (req,res)=>{
  const [r]=await db.query('SELECT * FROM skills WHERE faculty_id=?',[req.params.id]); res.json(r);
});
router.post('/', auth(['faculty']), async (req,res)=>{
  const {skill_name,start_date,end_date,level,ready_to_teach,notes_available,ppt_available}=req.body;
  const [r]=await db.query('INSERT INTO skills(faculty_id,skill_name,start_date,end_date,level,ready_to_teach,notes_available,ppt_available) VALUES (?,?,?,?,?,?,?,?)',
    [req.user.id,skill_name,start_date,end_date,level,!!ready_to_teach,!!notes_available,!!ppt_available]);
  res.json({id:r.insertId});
});
router.put('/:id', auth(['faculty']), async (req,res)=>{
  const {skill_name,start_date,end_date,level,ready_to_teach,notes_available,ppt_available}=req.body;
  await db.query('UPDATE skills SET skill_name=?,start_date=?,end_date=?,level=?,ready_to_teach=?,notes_available=?,ppt_available=? WHERE id=? AND faculty_id=?',
    [skill_name,start_date,end_date,level,!!ready_to_teach,!!notes_available,!!ppt_available,req.params.id,req.user.id]);
  res.json({ok:true});
});
router.delete('/:id', auth(['faculty']), async (req,res)=>{
  await db.query('DELETE FROM skills WHERE id=? AND faculty_id=?',[req.params.id,req.user.id]); res.json({ok:true});
});
module.exports=router;
