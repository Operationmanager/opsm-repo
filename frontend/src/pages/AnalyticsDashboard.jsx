import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import api from '../utils/api';
import { BarChart, LineChart, PieChart, DoughnutChart } from '../components/Charts';
export default function AnalyticsDashboard({title}){
  const [d,setD] = useState(null);
  useEffect(()=>{
    api.get('/analytics/overview').then(r=>setD(r.data)).catch(e=>toast.error(e.message));
    api.get('/payments/overdue/list').then(r=>{
      if (r.data.length) toast.warn(`⚠️ ${r.data.length} overdue EMI(s) need attention`, {autoClose:6000});
    }).catch(()=>{});
  },[]);
  if (!d) return<div>Loading…</div>;
  return<div>
    <div className="topbar">
      <div className="title">{title}</div>
      <div className="badge red">Overdue EMIs: {d.overdueCount}</div></div>
    <div className="grid grid-4" style={{marginBottom:16}}>
      <div className="card kpi">
        <div className="l">Outstanding accounts</div><div className="v">{d.outstanding.length}</div>
        </div>
      <div className="card kpi">
        <div className="l">Active batches</div><div className="v">{d.batchAvail.length}</div>
        </div>
      <div className="card kpi">
        <div className="l">Top scorer</div><div className="v">{d.topScorers[0]?.name || '-'}</div>
        </div>
      <div className="card kpi">
        <div className="l">Top attender</div><div className="v">{d.topAttenders[0]?.name || '-'}</div>
        </div>
    </div>
    <div className="grid grid-2">
      <div className="card">
        <h3>Payment Outstanding</h3>
        <BarChart labels={d.outstanding.map(x=>x.student)} data={d.outstanding.map(x=>Number(x.amount))} label="₹ Outstanding"/>

        </div>
      <div className="card">
        <h3>Attendance Deviation</h3>
        <LineChart labels={d.attendanceDev.map(x=>x.student)} data={d.attendanceDev.map(x=>Number(x.pct))} label="Attendance %"/>

        </div>
      <div className="card">
        <h3>Batch Availability</h3>
        <BarChart labels={d.batchAvail.map(x=>x.batch)} data={d.batchAvail.map(x=>x.capacity-x.enrolled)} label="Seats free"/>

        </div>
      <div className="card">
        <h3>Trending Courses</h3>
        <DoughnutChart labels={d.trending.map(x=>x.course)} data={d.trending.map(x=>x.enrolled)}/></div>
    </div>
  </div>;
}
