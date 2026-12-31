import React, { useState } from 'react';
import { Lock } from 'lucide-react';
import { ADMIN_TOKEN_KEY, API_BASE_URL } from '../services/adminApi';

export const LoginPage: React.FC<{ onSignedIn: () => void }> = ({ onSignedIn }) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      const response = await fetch(`${API_BASE_URL}/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password })
      });
      const json = await response.json().catch(() => ({}));
      if (!response.ok || !json.success || !json.data?.token) throw new Error(json.error || 'Admin sign-in failed.');
      localStorage.setItem(ADMIN_TOKEN_KEY, json.data.token);
      onSignedIn();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Admin sign-in failed.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <form onSubmit={submit} className="w-full max-w-sm rounded-2xl border border-gray-200 bg-white p-8 shadow-sm">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#6B1D2F] text-white">
            <Lock className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-serif text-lg font-semibold text-gray-900">KYRAA Admin</h1>
            <p className="text-xs text-gray-500">Sign in to manage the store</p>
          </div>
        </div>
        <label htmlFor="admin-password" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-500">Admin password</label>
        <input
          id="admin-password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
          className="min-h-11 w-full rounded-lg border border-gray-300 px-3 text-sm text-gray-900 outline-none focus:border-[#6B1D2F] focus:ring-2 focus:ring-[#6B1D2F]/20"
        />
        {error && <p role="alert" className="mt-3 rounded-lg border border-red-200 bg-red-50 p-2.5 text-xs text-red-700">{error}</p>}
        <button type="submit" disabled={saving} className="mt-5 min-h-11 w-full rounded-lg bg-[#6B1D2F] px-4 text-sm font-semibold text-white disabled:opacity-60">
          {saving ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </main>
  );
};
