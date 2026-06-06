import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import api from '../../utils/api';
import Modal from '../../components/Modal';
export default function Payments(){
  const [list,setList]=useState([]); const [students,setStudents]=useState([]);
  const [planOpen,setPlanOpen]=useState(false);
  const [plan,setPlan]=useState({student_id:'',type:'emi',total_amount:'',num_installments:6,start_date:''});
  const load = ()=>api.get('/payments').then(r=>setList(r.data));
  useEffect(()=>{ load(); api.get('/students').then(r=>setStudents(r.data));
    api.get('/payments/overdue/list').then(r=>{ if(r.data.length) toast.error(`🔴 ${r.data.length} overdue EMI(s)!`,{autoClose:6000}); });
  },[]);
  const submitPlan=async e=>{
    e.preventDefault();
    if(!plan.student_id||!plan.total_amount||!plan.start_date) return toast.error('Fill all fields');
    try{ await api.post('/payments/plan',plan); toast.success('Plan created'); setPlanOpen(false); load(); }
    catch(e){ toast.error(e.response?.data?.error||e.message); }
  };
  const markPaid=async id=>{ const tx=prompt('Transaction ID?')||''; await api.put(`/payments/${id}/pay`,{mode:'UPI',transaction_id:tx}); load(); };
  const remind=async id=>{ await api.post(`/payments/${id}/remind`); toast.success('Reminder sent'); };
  const overdueCount = list.filter(p=>p.status==='overdue').length;
  return <div>
    <div className="topbar"><div className="title">Payments</div>
      <div className="row">
        <span className="badge red">Overdue: {overdueCount}</span>
        <button className="btn btn-orange" onClick={()=>setPlanOpen(true)}>+ New Payment Plan</button>
      </div>
    </div>
    <div className="card"><table><thead><tr>
      <th>Student</th><th>Type</th><th>Amount</th><th>Due</th><th>Status</th><th>Mode</th><th>Txn</th><th></th>
    </tr></thead><tbody>
      {list.map(p=><tr key={p.id} style={p.status==='overdue'?{background:'#fff5f5'}:{}}>
        <td>{p.student_name}</td><td>{p.type}</td><td>₹{p.amount}</td><td>{p.due_date?.slice(0,10)}</td>
        <td><span className={'badge '+(p.status==='paid'?'green':p.status==='overdue'?'red':'amber')}>{p.status}</span></td>
        <td>{p.mode||'-'}</td><td>{p.transaction_id||'-'}</td>
        <td className="row">
          {p.status!=='paid' && <button className="btn" onClick={()=>markPaid(p.id)}>Mark Paid</button>}
          {p.status==='overdue' && <button className="btn btn-mustard" onClick={()=>remind(p.id)}>Remind</button>}
        </td>
      </tr>)}
    </tbody></table></div>
    {planOpen && <Modal title="Create Payment Plan" onClose={()=>setPlanOpen(false)}>
      <form onSubmit={submitPlan} className="form-grid">
        <div><label>Student*</label><select className="input" value={plan.student_id} onChange={e=>setPlan({...plan,student_id:e.target.value})}>
          <option value="">Select…</option>{students.map(s=><option key={s.id} value={s.id}>{s.name} — {s.course_name}</option>)}</select></div>
        <div><label>Type</label><select className="input" value={plan.type} onChange={e=>setPlan({...plan,type:e.target.value})}><option value="emi">EMI</option><option value="full">Full Payment</option></select></div>
        <div><label>Total Amount*</label><input className="input" type="number" value={plan.total_amount} onChange={e=>setPlan({...plan,total_amount:e.target.value})}/></div>
        {plan.type==='emi' && <div><label>EMI Count (max = course months)</label><input className="input" type="number" value={plan.num_installments} onChange={e=>setPlan({...plan,num_installments:e.target.value})}/></div>}
        <div><label>Start Date*</label><input className="input" type="date" value={plan.start_date} onChange={e=>setPlan({...plan,start_date:e.target.value})}/></div>
        <button className="btn">Create</button>
      </form>
    </Modal>}
  </div>;
}
