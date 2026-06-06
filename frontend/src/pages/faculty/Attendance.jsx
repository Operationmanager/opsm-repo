import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import api from '../../utils/api';
import { LineChart } from '../../components/Charts';
export default function(){
  const [students,setStudents]=useState([]); const [batches,setBatches]=useState([]);
  const [form,setForm]=useState({student_id:'',batch_id:'',date:new Date().toISOString().slice(0,10),status:'present',hours_completed:2});
  const [history,setHistory]=useState([]);
  useEffect(()=>{ api.get('/students').then(r=>setStudents(r.data)); api.get('/batches').then(r=>setBatches(r.data)); },[]);
  const loadHist = sid=> sid && api.get(`/attendance/student/${sid}`).then(r=>setHistory(r.data));
  const submit=async e=>{
    e.preventDefault();
    if(!form.student_id||!form.batch_id) return toast.error('Select student & batch');
    try{ const {data}=await api.post('/attendance',form); toast.success(`Marked. New attendance ${data.attendance_percentage}%`); loadHist(form.student_id); }
    catch(e){ toast.error(e.message); }
  };
  return <div>
    <div className="topbar"><div className="title">Attendance</div></div>
    <div className="card" style={{marginBottom:16}}>
      <form onSubmit={submit} className="grid grid-4" style={{alignItems:'end'}}>
        <div><label>Student</label><select className="input" value={form.student_id} onChange={e=>{setForm({...form,student_id:e.target.value}); loadHist(e.target.value);}}>
          <option value="">Select…</option>{students.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select></div>
        <div><label>Batch</label><select className="input" value={form.batch_id} onChange={e=>setForm({...form,batch_id:e.target.value})}>
          <option value="">Select…</option>{batches.map(b=><option key={b.id} value={b.id}>{b.name}</option>)}</select></div>
        <div><label>Date</label><input className="input" type="date" value={form.date} onChange={e=>setForm({...form,date:e.target.value})}/></div>
        <div><label>Status</label><select className="input" value={form.status} onChange={e=>setForm({...form,status:e.target.value})}><option value="present">Present</option><option value="absent">Absent</option></select></div>
        <div><label>Hours</label><input className="input" type="number" step="0.5" value={form.hours_completed} onChange={e=>setForm({...form,hours_completed:e.target.value})}/></div>
        <button className="btn">Mark</button>
      </form>
    </div>
    {history.length>0 && <div className="card"><h3>Attendance Trend</h3>
      <LineChart labels={history.map(h=>h.date.slice(0,10))} data={history.map(h=>h.status==='present'?h.hours_completed||1:0)} label="Hours / Day"/>
    </div>}
  </div>;
}
