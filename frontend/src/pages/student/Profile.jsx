import { useEffect, useState } from 'react';
import api from '../../utils/api';
export default function(){
  const [me,setMe]=useState(null); const [pay,setPay]=useState([]);
  useEffect(()=>{ api.get('/students/me').then(r=>setMe(r.data));
    api.get('/payments/me').then(r=>setPay(r.data)); },[]);
  if(!me) return <div>Loading…</div>;
  return <div>
    <div className="topbar"><div className="title">My Profile</div></div>
    <div className="grid grid-2">
      <div className="card">
        <h3>{me.name}</h3>
        <p><b>Email:</b> {me.email}<br/><b>Mobile:</b> {me.mobile}<br/><b>Course:</b> {me.course_name}</p>
        <p><b>Start:</b> {me.start_date?.slice(0,10)} <b>End:</b> {me.end_date?.slice(0,10)}</p>
        <div className="grid grid-2">
          <div className="card kpi"><div className="l">Attendance</div><div className="v">{me.attendance_percentage}%</div></div>
          <div className="card kpi"><div className="l">Marks</div><div className="v">{me.assessment_marks}</div></div>
        </div>
      </div>
      <div className="card"><h3>My Payments</h3>
        <table><thead><tr><th>Amount</th><th>Due</th><th>Status</th></tr></thead>
          <tbody>{pay.map(p=><tr key={p.id}><td>₹{p.amount}</td><td>{p.due_date?.slice(0,10)}</td>
            <td><span className={'badge '+(p.status==='paid'?'green':p.status==='overdue'?'red':'amber')}>{p.status}</span></td></tr>)}</tbody></table>
      </div>
    </div>
  </div>;
}
