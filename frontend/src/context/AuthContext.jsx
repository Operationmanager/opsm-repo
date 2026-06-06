import { createContext, useContext, useEffect, useState } from 'react';
const AuthCtx = createContext(null);
export function AuthProvider({children}){
  const [user,setUser] = useState(()=>{ 
    try{return JSON.parse(localStorage.getItem('user'))}
    catch{return null} });
  useEffect(()=>{ 
    if(user) localStorage.setItem('user',JSON.stringify(user)); },[user]);
  const login = (token,u)=>{ localStorage.setItem('token',token); setUser(u); };
  const logout = ()=>{ localStorage.clear(); setUser(null); window.location.href='/login'; };
  return<AuthCtx.Provider value={{user,login,logout}}>{children}</AuthCtx.Provider>;
}
export const useAuth = ()=>useContext(AuthCtx);
