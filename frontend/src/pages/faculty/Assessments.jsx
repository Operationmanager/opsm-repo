import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import api from '../../utils/api';
import { LineChart } from '../../components/Charts';
export default function(){
  const [students,setStudents]=useState([]); const [hist,setHist]=useState([]);
  const [form,setForm]=useState({student_id:'',date:new Date().toISOString().slice(0,10),marks:'',feedback:''});
  useEffect(()=>{ api.get('/students').then(r=>setStudents(r.data)); },[]);
  const load=sid=> sid && api.get(`/assessments/student/${sid}`).then(r=>setHist(r.data));
  const submit=async e=>{
    e.preventDefault();
    if(!form.student_id||!form.marks) return toast.error('Student & marks required');
    if(form.marks<0||form.marks>100) return toast.error('Marks 0-100');
    await api.post('/assessments',form); toast.success('Saved'); load(form.student_id);
  };
  return <div>
    <div className="topbar"><div className="title">Assessments</div></div>
    <div className="card" style={{marginBottom:16}}>
      <form onSubmit={submit} className="grid grid-4" style={{alignItems:'end'}}>
        <div><label>Student</label><select className="input" value={form.student_id} onChange={e=>{setForm({...form,student_id:e.target.value}); load(e.target.value);}}><option value="">Select…</option>{students.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select></div>
        <div><label>Date</label><input className="input" type="date" value={form.date} onChange={e=>setForm({...form,date:e.target.value})}/></div>
        <div><label>Marks</label><input className="input" type="number" value={form.marks} onChange={e=>setForm({...form,marks:e.target.value})}/></div>
        <div><label>Feedback</label><input className="input" value={form.feedback} onChange={e=>setForm({...form,feedback:e.target.value})}/></div>
        <button className="btn">Save</button>
      </form>
    </div>
    {hist.length>0 && <div className="card"><h3>Performance Trend</h3>
      <LineChart labels={hist.map(h=>h.date.slice(0,10))} data={hist.map(h=>Number(h.marks))} label="Marks"/>
    </div>}
  </div>;
}
