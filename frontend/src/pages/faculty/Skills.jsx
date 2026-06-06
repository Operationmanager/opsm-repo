import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import api from '../../utils/api';
import Modal from '../../components/Modal';
const empty={skill_name:'',start_date:'',end_date:'',level:'beginner',ready_to_teach:false,notes_available:false,ppt_available:false};
export default function(){
  const [list,setList]=useState([]); const [open,setOpen]=useState(false); const [form,setForm]=useState(empty);
  const load=()=>api.get('/skills/me').then(r=>setList(r.data));
  useEffect(()=>{ load(); },[]);
  const submit=async e=>{
    e.preventDefault();
    if(!form.skill_name) return toast.error('Skill name required');
    if(form.id) await api.put(`/skills/${form.id}`,form); else await api.post('/skills',form);
    toast.success('Saved'); setOpen(false); setForm(empty); load();
  };
  const remove=async id=>{ if(!confirm('Delete?')) return; await api.delete(`/skills/${id}`); load(); };
  return <div>
    <div className="topbar"><div className="title">Skill-up</div>
      <button className="btn btn-orange" onClick={()=>{setForm(empty);setOpen(true);}}>+ Add Skill</button></div>
    <div className="card"><table><thead><tr><th>Skill</th><th>Level</th><th>Start</th><th>End</th><th>Teach</th><th>Notes</th><th>PPT</th><th></th></tr></thead>
      <tbody>{list.map(s=><tr key={s.id}><td>{s.skill_name}</td><td>{s.level}</td><td>{s.start_date?.slice(0,10)}</td><td>{s.end_date?.slice(0,10)}</td>
        <td>{s.ready_to_teach?'✅':'—'}</td><td>{s.notes_available?'✅':'—'}</td><td>{s.ppt_available?'✅':'—'}</td>
        <td className="row"><button className="btn btn-ghost" onClick={()=>{setForm({...s,start_date:s.start_date?.slice(0,10),end_date:s.end_date?.slice(0,10)});setOpen(true);}}>Edit</button>
          <button className="btn btn-danger" onClick={()=>remove(s.id)}>Del</button></td></tr>)}</tbody></table></div>
    {open && <Modal title={form.id?'Edit Skill':'Add Skill'} onClose={()=>setOpen(false)}>
      <form onSubmit={submit} className="form-grid">
        <div><label>Skill*</label><input className="input" value={form.skill_name} onChange={e=>setForm({...form,skill_name:e.target.value})}/></div>
        <div><label>Level</label><select className="input" value={form.level} onChange={e=>setForm({...form,level:e.target.value})}><option>beginner</option><option>intermediate</option><option>advanced</option><option>expert</option></select></div>
        <div className="row" style={{gap:12}}>
          <div style={{flex:1}}><label>Start</label><input className="input" type="date" value={form.start_date} onChange={e=>setForm({...form,start_date:e.target.value})}/></div>
          <div style={{flex:1}}><label>End</label><input className="input" type="date" value={form.end_date} onChange={e=>setForm({...form,end_date:e.target.value})}/></div>
        </div>
        <label className="row"><input type="checkbox" checked={form.ready_to_teach} onChange={e=>setForm({...form,ready_to_teach:e.target.checked})}/> Ready to teach</label>
        <label className="row"><input type="checkbox" checked={form.notes_available} onChange={e=>setForm({...form,notes_available:e.target.checked})}/> Notes available</label>
        <label className="row"><input type="checkbox" checked={form.ppt_available} onChange={e=>setForm({...form,ppt_available:e.target.checked})}/> PPT available</label>
        <button className="btn">Save</button>
      </form>
    </Modal>}
  </div>;
}
