import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import api from '../../utils/api';
import Modal from '../../components/Modal';
const empty = {name:'',email:'',mobile:'',skills:'',password:'password123',students_completed:0,
  tasks_completed:0,students_placed:0,attendance_in:'09:00',attendance_out:'18:00'};
export default function FacultyMgmt(){
  const [list,setList] = useState([]);
  const [open,setOpen]=useState(false);
   const [form,setForm]=useState(empty);
  const load = ()=>api.get('/faculty').then(r=>setList(r.data));
  useEffect(()=>{ load(); },[]);
  const submit = async (e)=>{
    e.preventDefault();
    if (!form.name || !form.email) return toast.error('Name and email required');
    try {
      if (form.id) await api.put(`/faculty/${form.id}`, form);
      else await api.post('/faculty', form);
      toast.success('Saved'); 
      setOpen(false);
       setForm(empty); 
       load();
    } catch(e){ toast.error(e.response?.data?.error||e.message); }
  };
  const remove = async id => {
     if(!confirm('Delete?')) return; 
     await api.delete(`/faculty/${id}`); toast.success('Deleted'); load(); };
  const edit = f => { setForm({...f, password:'unchanged'}); setOpen(true); };
  return<div>
    <div className="topbar">
      <div className="title">Faculty Management</div>
      <button className="btn btn-orange" onClick={()=>{setForm(empty);setOpen(true);}}>+ Add Faculty</button></div>
    <div className="card">
      <table>
        <thead>
          <tr>
      <th>Name</th>
      <th>Email</th>
      <th>Mobile</th>
      <th>Skills</th>
      <th>Completed</th>
      <th>Placed</th>
      <th>Tasks</th>
      <th></th>
    </tr>
    </thead>
    <tbody>
      {list.map(f=><tr key={f.id}>
        <td>{f.name}</td>
        <td>{f.email}</td>
        <td>{f.mobile}</td>
        <td>{f.skills}</td>
        <td>{f.students_completed}</td>
        <td>{f.students_placed}</td>
        <td>{f.tasks_completed}</td>
        <td className="row">
          <button className="btn btn-ghost" onClick={()=>edit(f)}>Edit</button>
          <button className="btn btn-danger" onClick={()=>remove(f.id)}>Del</button></td>
      </tr>)}
    </tbody>
    </table>
    </div>
    {open && <Modal title={form.id?'Edit Faculty':'Add Faculty'} onClose={()=>setOpen(false)}>
      <form onSubmit={submit} className="form-grid">
        <div>
          <label>Name*</label>
          <input className="input" value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/>
          </div>
        <div>
          <label>Email*</label>
          <input className="input" type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/>
          </div>
        <div>
          <label>Mobile</label>
          <input className="input" value={form.mobile||''} onChange={e=>setForm({...form,mobile:e.target.value})}/>
          </div>
        <div>
          <label>Skills</label><input className="input" value={form.skills||''} onChange={e=>setForm({...form,skills:e.target.value})}/></div>
        {form.id && <>
          <div className="row" style={{gap:12}}>
            <div style={{flex:1}}>
              <label>Students Completed</label>
              <input className="input" type="number" value={form.students_completed||0} onChange={e=>setForm({...form,students_completed:e.target.value})}/></div>
            <div style={{flex:1}}>
              <label>Students Placed</label>
              <input className="input" type="number" value={form.students_placed||0} onChange={e=>setForm({...form,students_placed:e.target.value})}/></div>
            <div style={{flex:1}}>
              <label>Tasks Completed</label><input className="input" type="number" value={form.tasks_completed||0} onChange={e=>setForm({...form,tasks_completed:e.target.value})}/></div>
          </div>
          <div className="row" style={{gap:12}}>
            <div style={{flex:1}}>
              <label>Attendance In</label>
              <input className="input" type="time" value={form.attendance_in||''} onChange={e=>setForm({...form,attendance_in:e.target.value})}/></div>
            <div style={{flex:1}}>
              <label>Attendance Out</label>
              <input className="input" type="time" value={form.attendance_out||''} onChange={e=>setForm({...form,attendance_out:e.target.value})}/></div>
          </div>
        </>}
        <button className="btn">Save</button>
      </form>
    </Modal>}
  </div>;
}
