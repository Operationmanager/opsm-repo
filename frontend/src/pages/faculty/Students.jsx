import { useEffect, useState } from 'react';
import api from '../../utils/api';
export default function(){
  const [list,setList]=useState([]);
  useEffect(()=>{ api.get('/students').then(r=>setList(r.data)); },[]);
  return <div>
    <div className="topbar"><div className="title">Students & Batch Details</div></div>
    <div className="card"><table><thead><tr><th>Name</th><th>Email</th><th>Course</th><th>Batch</th><th>Attn %</th><th>Marks</th></tr></thead>
    <tbody>{list.map(s=><tr key={s.id}><td>{s.name}</td><td>{s.email}</td><td>{s.course_name}</td><td>{s.batch_id||'-'}</td><td>{s.attendance_percentage}%</td><td>{s.assessment_marks}</td></tr>)}</tbody></table></div>
  </div>;
}
