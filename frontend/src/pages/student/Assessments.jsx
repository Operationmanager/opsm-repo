import { useEffect, useState } from 'react';
import api from '../../utils/api';
import { LineChart } from '../../components/Charts';
export default function(){
  const [list,setList]=useState([]);
  useEffect(()=>{ api.get('/assessments/me').then(r=>setList(r.data)); },[]);
  return <div>
    <div className="topbar"><div className="title">My Assessments</div></div>
    {list.length>0 && <div className="card" style={{marginBottom:16}}>
      <LineChart labels={list.map(h=>h.date.slice(0,10))} data={list.map(h=>Number(h.marks))} label="Marks"/>
    </div>}
    <div className="card"><table><thead><tr><th>Date</th><th>Marks</th><th>Feedback</th></tr></thead>
      <tbody>{list.map(a=><tr key={a.id}><td>{a.date?.slice(0,10)}</td><td>{a.marks}</td><td>{a.feedback}</td></tr>)}</tbody></table></div>
  </div>;
}
