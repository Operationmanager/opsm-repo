import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Layout from './components/Layout';
import SuperDashboard from './pages/super/Dashboard';
import FacultyMgmt from './pages/super/FacultyMgmt';
import SuperStudents from './pages/super/Students';
import SuperPayments from './pages/super/Payments';
import AdminDashboard from './pages/admin/Dashboard';
import AdminStudents from './pages/admin/Students';
import AdminBatches from './pages/admin/Batches';
import AdminPayments from './pages/admin/Payments';
import FacultyDashboard from './pages/faculty/Dashboard';
import FacStudents from './pages/faculty/Students';
import FacAttendance from './pages/faculty/Attendance';
import FacLogs from './pages/faculty/Logs';
import FacAssessments from './pages/faculty/Assessments';
import FacSkills from './pages/faculty/Skills';
import StudentProfile from './pages/student/Profile';
import StudentAssessments from './pages/student/Assessments';
import StudentFeedback from './pages/student/Feedback';

function Protected({roles, children}){
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace/>;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace/>;
  return children;
}
function Home(){
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace/>;
  const map = {super_admin:'/super',admin:'/admin',faculty:'/faculty',student:'/student'};
  return <Navigate to={map[user.role]} replace/>;
}

export default function App(){
  return (
    <Routes>
      <Route path="/login" element={<Login/>}/>
      <Route path="/" element={<Home/>}/>
      <Route element={<Protected roles={['super_admin']}><Layout/></Protected>}>
        <Route path="/super" element={<SuperDashboard/>}/>
        <Route path="/super/faculty" element={<FacultyMgmt/>}/>
        <Route path="/super/students" element={<SuperStudents/>}/>
        <Route path="/super/payments" element={<SuperPayments/>}/>
      </Route>
      <Route element={<Protected roles={['admin']}><Layout/></Protected>}>
        <Route path="/admin" element={<AdminDashboard/>}/>
        <Route path="/admin/students" element={<AdminStudents/>}/>
        <Route path="/admin/batches" element={<AdminBatches/>}/>
        <Route path="/admin/payments" element={<AdminPayments/>}/>
      </Route>
      <Route element={<Protected roles={['faculty']}><Layout/></Protected>}>
        <Route path="/faculty" element={<FacultyDashboard/>}/>
        <Route path="/faculty/students" element={<FacStudents/>}/>
        <Route path="/faculty/attendance" element={<FacAttendance/>}/>
        <Route path="/faculty/logs" element={<FacLogs/>}/>
        <Route path="/faculty/assessments" element={<FacAssessments/>}/>
        <Route path="/faculty/skills" element={<FacSkills/>}/>
      </Route>
      <Route element={<Protected roles={['student']}><Layout/></Protected>}>
        <Route path="/student" element={<StudentProfile/>}/>
        <Route path="/student/assessments" element={<StudentAssessments/>}/>
        <Route path="/student/feedback" element={<StudentFeedback/>}/>
      </Route>
    </Routes>
  );
}
