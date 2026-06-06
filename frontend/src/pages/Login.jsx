import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
export default function Login(){
  const [email,setEmail] = useState('superadmin@edu.com');
  const [password,setPassword] = useState('password123');
  const [loading,setLoading] = useState(false);
  const { login } = useAuth();
  const nav = useNavigate();
  const submit = async (e)=>{
    e.preventDefault();
    if (!email || !password) return toast.error('Email and password required');
    setLoading(true);
    try {const { data } = await api.post('/auth/login',{ email, password });
      login(data.token, data.user);
      toast.success(`Welcome ${data.user.name}`);
      nav('/');
    } catch(err){ toast.error(err.response?.data?.error || 'Login failed'); }
    finally{ setLoading(false); }
  };
  return<div className="login-wrap">
    <div className="login-card">
    <h1>EDU Platform</h1>
    <p>Sign in to your account</p>
    <form onSubmit={submit} className="form-grid">
      <div>
        <label>Email</label>
        <input className="input" value={email} onChange={e=>setEmail(e.target.value)} type="email" required/>
        </div>
      <div>
        <label>Password</label>
        <input className="input" value={password} onChange={e=>setPassword(e.target.value)} type="password" required/>
        </div>
      <button className="btn" disabled={loading}>{loading?'Signing in…':'Sign In'}</button>
    </form>
    {/* <div style={{marginTop:14,fontSize:12,color:'#6b7280'}}>
      Demo accounts (password: <b>password123</b>)<br/>
      superadmin@edu.com · admin@edu.com · faculty@edu.com · student@edu.com
    </div> */}
  </div>
  </div>;
}
