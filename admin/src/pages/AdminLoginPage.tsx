import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { loginAdmin } from '../services/adminSession';

export const AdminLoginPage: React.FC = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (event: React.FormEvent) => {
    event.preventDefault(); setBusy(true); setError('');
    try { await loginAdmin(email, password); navigate('/', { replace: true }); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Admin sign-in failed.'); }
    finally { setBusy(false); }
  };
  return <main className="min-h-screen bg-gray-50 flex items-center justify-center p-4"><form onSubmit={submit} className="w-full max-w-sm rounded-2xl border border-gray-200 bg-white p-6 shadow-sm"><h1 className="font-serif text-2xl text-[#6B1D2F]">Kyraa Admin</h1><p className="mt-1 text-sm text-gray-500">Sign in with an authorized admin account.</p>{error && <p role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}<label className="mt-5 block text-sm text-gray-700">Email<input autoComplete="username" type="email" required value={email} onChange={event=>setEmail(event.target.value)} className="mt-1 h-11 w-full rounded-lg border border-gray-300 px-3 outline-none focus:border-[#6B1D2F]" /></label><label className="mt-4 block text-sm text-gray-700">Password<input autoComplete="current-password" type="password" required value={password} onChange={event=>setPassword(event.target.value)} className="mt-1 h-11 w-full rounded-lg border border-gray-300 px-3 outline-none focus:border-[#6B1D2F]" /></label><button disabled={busy} className="mt-6 h-11 w-full rounded-lg bg-[#6B1D2F] font-semibold text-white disabled:opacity-60">{busy ? 'Signing in…' : 'Sign in'}</button></form></main>;
};
