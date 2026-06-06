import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
const NAV = {
  super_admin: [['/super','Dashboard'],['/super/faculty','Faculty'],['/super/students','Students'],['/super/payments','Payments']],
  admin: [['/admin','Dashboard'],['/admin/students','Students'],['/admin/batches','Batches'],['/admin/payments','Payments']],
  faculty: [['/faculty','Dashboard'],['/faculty/students','Students'],['/faculty/attendance','Attendance'],['/faculty/logs','Daily Log'],['/faculty/assessments','Assessments'],['/faculty/skills','Skill-up']],
  student: [['/student','Profile'],['/student/assessments','Assessments'],['/student/feedback','Feedback']],
};
export default function Layout(){
  const { user, logout } = useAuth();
  const items = NAV[user?.role] || [];
  return (<div className="shell">
      <aside className="sidebar">
        <h2>EDU Platform</h2><small>{user?.role.replace('_',' ').toUpperCase()}</small>
        <nav>{items.map(([to,label])=>(
          <NavLink key={to} to={to} end className={({isActive})=>isActive?'active':''}>{label}</NavLink>
        ))}</nav>
        <div style={{marginTop:'auto',paddingTop:30}}>
          <div style={{opacity:.8,fontSize:13,marginBottom:8}}>{user?.name}</div>
          <button className="btn btn-orange" onClick={logout} style={{width:'100%'}}>Logout</button>
        </div>
      </aside>
      <main className="main"><Outlet/></main>
    </div>
  );
}
