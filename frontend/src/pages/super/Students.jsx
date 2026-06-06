import { useEffect, useState } from 'react';
import api from '../../utils/api';
export default function(){
  const [list,setList]=useState([]);
  useEffect(()=>{ api.get('/students').then(r=>setList(r.data)); },[]);
  return<div>
    <div className="topbar">
      <div className="title">Student Performance</div>
    </div>
    <div className="card">
      <table>
        <thead>
          <tr>
      <th>Name</th>
      <th>Course</th>
      <th>Attendance %</th>
      <th>Marks</th>
      <th>Fees</th>
      <th>Feedback</th>
    </tr>
    </thead>
    <tbody>
      {list.map(s=>
      <tr key={s.id}>
        <td>{s.name}</td>
        <td>{s.course_name||'-'}</td>
        <td>{s.attendance_percentage}%</td>
        <td>{s.assessment_marks}</td>
        <td><span className={'badge '+(s.fees_compliance==='compliant'?'green':s.fees_compliance==='partial'?'amber':'red')}>{s.fees_compliance}</span></td>
        <td>{s.faculty_feedback||'-'}</td>
      </tr>)}
    </tbody>
    </table>
    </div>
  </div>;
}
