const router = require('express').Router();
const db = require('../config/db');
const auth = require('../middleware/auth');
router.get('/', auth(), async (_req,res)=>{ const [r]=await db.query('SELECT * FROM courses'); res.json(r); });
router.post('/', auth(['super_admin','admin']), async (req,res)=>{
  const {name,fees,duration_months}=req.body;
  const [r]=await db.query('INSERT INTO courses(name,fees,duration_months) VALUES (?,?,?)',[name,fees,duration_months]);
  res.json({id:r.insertId});
});
router.delete('/:id',auth(['super_admin']),async(req,res)=>{await db.query('DELETE FROM courses WHERE id=?',[req.params.id]);res.json({ok:true});});
module.exports=router;
