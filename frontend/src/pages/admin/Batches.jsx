import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import api from '../../utils/api';
import Modal from '../../components/Modal';
const empty={name:'',timing:'',type:'Weekday',course_id:'',faculty_id:'',capacity:10,start_date:'',end_date:'',status:'active',remarks:''};
const statusBadge = s => s==='active'?'green':s==='progress'?'amber':'red';
export default function(){
  const [list,setList]=useState([]); const [courses,setCourses]=useState([]); const [faculty,setFaculty]=useState([]); const [students,setStudents]=useState([]);
  const [open,setOpen]=useState(false); const [form,setForm]=useState(empty);
  const [allocOpen,setAllocOpen]=useState(null);
  const load=()=>api.get('/batches').then(r=>setList(r.data));
  useEffect(()=>{ load();
    api.get('/courses').then(r=>setCourses(r.data));
    api.get('/faculty').then(r=>setFaculty(r.data));
    api.get('/students').then(r=>setStudents(r.data));
  },[]);
  const submit=async e=>{
    e.preventDefault();
    if(!form.name||!form.course_id||!form.faculty_id) return toast.error('Name, course & faculty required');
    if(form.status==='extended' && !form.remarks) return toast.error('Remarks required for extended');
    try{
      if(form.id) await api.put(`/batches/${form.id}`,form);
      else await api.post('/batches',form);
      toast.success('Saved'); setOpen(false); setForm(empty); load();
    }catch(e){ toast.error(e.response?.data?.error||e.message); }
  };
  const remove=async id=>{ if(!confirm('Delete?')) return; await api.delete(`/batches/${id}`); load(); };
  const edit=b=>{ setForm({...b,start_date:b.start_date?.slice(0,10),end_date:b.end_date?.slice(0,10)}); setOpen(true); };
  const allocate=async sid=>{
    try{ await api.post(`/batches/${allocOpen.id}/allocate`,{student_id:sid});
      toast.success('Allocated; student & faculty notified'); setAllocOpen(null); load();
    }catch(e){ toast.error(e.response?.data?.error||e.message); }
  };
  return <div>
    <div className="topbar"><div className="title">Batches</div>
      <button className="btn btn-orange" onClick={()=>{setForm(empty);setOpen(true);}}>+ Add Batch</button></div>
    <div className="card"><table><thead><tr>
      <th>Name</th><th>Course</th><th>Faculty</th><th>Timing</th><th>Capacity</th><th>Status</th><th></th>
    </tr></thead><tbody>
      {list.map(b=><tr key={b.id}><td>{b.name}</td><td>{b.course_name}</td><td>{b.faculty_name}</td>
        <td>{b.timing}</td><td>{b.enrolled}/{b.capacity}</td>
        <td><span className={'badge '+statusBadge(b.status)}>{b.status}</span>{b.remarks?<div style={{fontSize:11,color:'#991b1b'}}>{b.remarks}</div>:null}</td>
        <td className="row">
          <button className="btn btn-ghost" onClick={()=>edit(b)}>Edit</button>
          <button className="btn btn-mustard" onClick={()=>setAllocOpen(b)}>Allocate</button>
          <button className="btn btn-danger" onClick={()=>remove(b.id)}>Del</button>
        </td></tr>)}
    </tbody></table></div>
    {open && <Modal title={form.id?'Edit Batch':'Add Batch'} onClose={()=>setOpen(false)}>
      <form onSubmit={submit} className="form-grid">
        <div><label>Name*</label><input className="input" value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></div>
        <div><label>Timing</label><input className="input" value={form.timing} onChange={e=>setForm({...form,timing:e.target.value})}/></div>
        <div><label>Type</label><select className="input" value={form.type} onChange={e=>setForm({...form,type:e.target.value})}><option>Weekday</option><option>Weekend</option><option>Online</option></select></div>
        <div><label>Course*</label><select className="input" value={form.course_id} onChange={e=>setForm({...form,course_id:e.target.value})}><option value="">Select…</option>{courses.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
        <div><label>Faculty*</label><select className="input" value={form.faculty_id} onChange={e=>setForm({...form,faculty_id:e.target.value})}><option value="">Select…</option>{faculty.map(f=><option key={f.id} value={f.id}>{f.name}</option>)}</select></div>
        <div className="row" style={{gap:12}}>
          <div style={{flex:1}}><label>Capacity (≤10)</label><input className="input" type="number" max="10" value={form.capacity} onChange={e=>setForm({...form,capacity:Math.min(10,Number(e.target.value))})}/></div>
          <div style={{flex:1}}><label>Status</label><select className="input" value={form.status} onChange={e=>setForm({...form,status:e.target.value})}><option value="active">active (green)</option><option value="progress">progress (amber)</option><option value="extended">extended (red)</option></select></div>
        </div>
        <div className="row" style={{gap:12}}>
          <div style={{flex:1}}><label>Start</label><input className="input" type="date" value={form.start_date} onChange={e=>setForm({...form,start_date:e.target.value})}/></div>
          <div style={{flex:1}}><label>End</label><input className="input" type="date" value={form.end_date} onChange={e=>setForm({...form,end_date:e.target.value})}/></div>
        </div>
        {form.status==='extended' && <div><label>Remarks*</label><textarea className="input" value={form.remarks||''} onChange={e=>setForm({...form,remarks:e.target.value})}/></div>}
        <button className="btn">Save</button>
      </form>
    </Modal>}
    {allocOpen && <Modal title={`Allocate to ${allocOpen.name}`} onClose={()=>setAllocOpen(null)}>
      <div className="card"><table><thead><tr><th>Name</th><th>Course</th><th></th></tr></thead><tbody>
        {students.filter(s=>!s.batch_id || s.batch_id===allocOpen.id).map(s=><tr key={s.id}>
          <td>{s.name}</td><td>{s.course_name}</td>
          <td><button className="btn" onClick={()=>allocate(s.id)} disabled={s.batch_id===allocOpen.id}>{s.batch_id===allocOpen.id?'In batch':'Allocate'}</button></td>
        </tr>)}
      </tbody></table></div>
    </Modal>}
  </div>;
}
