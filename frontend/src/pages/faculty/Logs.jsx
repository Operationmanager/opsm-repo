import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import api from '../../utils/api';
export default function(){
  const [batches,setBatches]=useState([]); const [logs,setLogs]=useState([]);
  const [form,setForm]=useState({batch_id:'',date:new Date().toISOString().slice(0,10),day_number:1,topics:''});
  const [filter,setFilter]=useState(''); const [compare,setCompare]=useState(null);
  useEffect(()=>{ api.get('/batches').then(r=>setBatches(r.data)); load(); },[]);
  const load=()=>api.get('/logs',{params:{batch_id:filter||undefined}}).then(r=>setLogs(r.data));
  useEffect(()=>{ load(); },[filter]);
  const submit=async e=>{
    e.preventDefault();
    if(!form.batch_id||!form.topics) return toast.error('Batch and topics required');
    await api.post('/logs',form); toast.success('Log added'); setForm({...form,topics:''}); load();
  };
  const upload=async e=>{
    const file = e.target.files[0]; if(!file||!filter) return toast.error('Select batch filter & file');
    const fd = new FormData(); fd.append('file',file); fd.append('batch_id',filter);
    const {data} = await api.post('/logs/compare',fd,{headers:{'Content-Type':'multipart/form-data'}});
    setCompare(data);
  };
  return <div>
    <div className="topbar"><div className="title">Daily Logs & Day Plan</div></div>
    <div className="card" style={{marginBottom:16}}>
      <form onSubmit={submit} className="grid grid-4" style={{alignItems:'end'}}>
        <div><label>Batch</label><select className="input" value={form.batch_id} onChange={e=>setForm({...form,batch_id:e.target.value})}><option value="">Select…</option>{batches.map(b=><option key={b.id} value={b.id}>{b.name}</option>)}</select></div>
        <div><label>Date</label><input className="input" type="date" value={form.date} onChange={e=>setForm({...form,date:e.target.value})}/></div>
        <div><label>Day #</label><input className="input" type="number" value={form.day_number} onChange={e=>setForm({...form,day_number:e.target.value})}/></div>
        <div><label>Topics</label><input className="input" value={form.topics} onChange={e=>setForm({...form,topics:e.target.value})}/></div>
        <button className="btn">Add Log</button>
      </form>
    </div>
    <div className="card" style={{marginBottom:16}}>
      <div className="row" style={{justifyContent:'space-between'}}>
        <div className="row">
          <label>Filter Batch:</label>
          <select className="input" style={{width:200}} value={filter} onChange={e=>setFilter(e.target.value)}><option value="">All</option>{batches.map(b=><option key={b.id} value={b.id}>{b.name}</option>)}</select>
        </div>
        <div><label>Upload Day Plan (xlsx: day_number, topics)</label><input type="file" accept=".xlsx,.xls" onChange={upload}/></div>
      </div>
      <table style={{marginTop:14}}><thead><tr><th>Date</th><th>Day</th><th>Topics</th></tr></thead>
        <tbody>{logs.map(l=><tr key={l.id}><td>{l.date?.slice(0,10)}</td><td>{l.day_number}</td><td>{l.topics}</td></tr>)}</tbody></table>
    </div>
    {compare && <div className="card"><h3>Plan vs Actual</h3>
      <table><thead><tr><th>Day</th><th>Planned</th><th>Actual</th><th>Match</th></tr></thead>
      <tbody>{compare.map((c,i)=><tr key={i}><td>{c.day}</td><td>{c.planned}</td><td>{c.actual}</td><td><span className={'badge '+(c.match?'green':'red')}>{c.match?'Match':'Diff'}</span></td></tr>)}</tbody></table>
    </div>}
  </div>;
}
