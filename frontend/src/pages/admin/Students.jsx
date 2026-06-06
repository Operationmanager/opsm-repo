import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import api from '../../utils/api';
import Modal from '../../components/Modal';
const empty={name:'',email:'',mobile:'',course_id:'',start_date:'',end_date:''};
export default function(){
  const [list,setList]=useState([]); const [courses,setCourses]=useState([]);
  const [open,setOpen]=useState(false); const [form,setForm]=useState(empty);
  const load=()=>api.get('/students').then(r=>setList(r.data));
  useEffect(()=>{ load(); api.get('/courses').then(r=>setCourses(r.data)); },[]);
  const submit=async e=>{
    e.preventDefault();
    if(!form.name||!form.email||!form.course_id) return toast.error('Name, email & course required');
    if(!/\S+@\S+\.\S+/.test(form.email)) return toast.error('Invalid email');
    try{
      if(form.id) await api.put(`/students/${form.id}`,form);
      else await api.post('/students',form);
      toast.success('Saved'); setOpen(false); setForm(empty); load();
    }catch(e){ toast.error(e.response?.data?.error||e.message); }
  };
  const remove=async id=>{ if(!confirm('Delete?')) return; await api.delete(`/students/${id}`); load(); };
  const edit=s=>{ setForm({id:s.id,name:s.name,email:s.email,mobile:s.mobile,course_id:s.course_id,start_date:s.start_date?.slice(0,10)||'',end_date:s.end_date?.slice(0,10)||'',attendance_percentage:s.attendance_percentage,fees_compliance:s.fees_compliance,assessment_marks:s.assessment_marks}); setOpen(true); };
  return <div>
    <div className="topbar"><div className="title">Students</div>
      <button className="btn btn-orange" onClick={()=>{setForm(empty);setOpen(true);}}>+ Add Student</button></div>
    <div className="card"><table><thead><tr>
      <th>Name</th><th>Email</th><th>Mobile</th><th>Course</th><th>Start</th><th>End</th><th></th>
    </tr></thead><tbody>
      {list.map(s=><tr key={s.id}><td>{s.name}</td><td>{s.email}</td><td>{s.mobile}</td>
        <td>{s.course_name||'-'}</td><td>{s.start_date?.slice(0,10)}</td><td>{s.end_date?.slice(0,10)}</td>
        <td className="row"><button className="btn btn-ghost" onClick={()=>edit(s)}>Edit</button>
          <button className="btn btn-danger" onClick={()=>remove(s.id)}>Del</button></td></tr>)}
    </tbody></table></div>
    {open && <Modal title={form.id?'Edit Student':'Add Student'} onClose={()=>setOpen(false)}>
      <form onSubmit={submit} className="form-grid">
        <div><label>Name*</label><input className="input" value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></div>
        <div><label>Email*</label><input className="input" type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/></div>
        <div><label>Mobile</label><input className="input" value={form.mobile||''} onChange={e=>setForm({...form,mobile:e.target.value})}/></div>
        <div><label>Course*</label><select className="input" value={form.course_id} onChange={e=>setForm({...form,course_id:e.target.value})}>
          <option value="">Select…</option>{courses.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
        <div className="row" style={{gap:12}}>
          <div style={{flex:1}}><label>Start</label><input className="input" type="date" value={form.start_date} onChange={e=>setForm({...form,start_date:e.target.value})}/></div>
          <div style={{flex:1}}><label>End</label><input className="input" type="date" value={form.end_date} onChange={e=>setForm({...form,end_date:e.target.value})}/></div>
        </div>
        <button className="btn">Save</button>
      </form>
    </Modal>}
  </div>;
}
