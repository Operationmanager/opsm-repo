import { useState } from 'react';
import { toast } from 'react-toastify';
import api from '../../utils/api';
export default function(){
  const [f,setF]=useState({faculty_satisfaction:5,course_satisfaction:5,classroom_satisfaction:5});
  const submit=async e=>{
    e.preventDefault();
    for(const k of Object.keys(f)) if(f[k]<1||f[k]>5) return toast.error(`${k} must be 1-5`);
    await api.post('/feedback',f); toast.success('Thanks for your feedback!');
  };
  return <div>
    <div className="topbar"><div className="title">Feedback</div></div>
    <div className="card" style={{maxWidth:520}}>
      <form onSubmit={submit} className="form-grid">
        {['faculty_satisfaction','course_satisfaction','classroom_satisfaction'].map(k=>
          <div key={k}><label>{k.replace(/_/g,' ').replace(/\b\w/g,c=>c.toUpperCase())} (1-5)</label>
            <input className="input" type="number" min="1" max="5" value={f[k]} onChange={e=>setF({...f,[k]:Number(e.target.value)})}/></div>)}
        <button className="btn">Submit Feedback</button>
      </form>
    </div>
  </div>;
}
