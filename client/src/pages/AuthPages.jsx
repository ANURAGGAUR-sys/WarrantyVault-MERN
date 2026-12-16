import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

function AuthForm({ mode }) {
  const isRegister = mode === 'register';
  const navigate = useNavigate();
  const { saveSession } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function update(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function submit(event) {
    event.preventDefault();
    setError('');

    if (isRegister && form.password !== form.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);
    try {
      const response = await api.post(
        isRegister ? '/auth/register' : '/auth/login',
        {
          name: form.name,
          email: form.email,
          password: form.password,
        },
      );
      saveSession(response.data.token, response.data.user);
      navigate('/dashboard');
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to continue');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
      <form onSubmit={submit} className="w-full max-w-md rounded-2xl bg-white p-7 shadow-lg">
        <h1 className="text-2xl font-bold text-navy-900">
          {isRegister ? 'Create your account' : 'Welcome back'}
        </h1>
        <p className="mt-1 text-sm text-slate-500">WarrantyVault</p>

        {error && <p className="mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

        {isRegister && (
          <label className="mt-5 block text-sm font-medium text-slate-700">
            Name
            <input name="name" value={form.name} onChange={update} required className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5" />
          </label>
        )}

        <label className="mt-5 block text-sm font-medium text-slate-700">
          Email
          <input type="email" name="email" value={form.email} onChange={update} required className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5" />
        </label>
        <label className="mt-4 block text-sm font-medium text-slate-700">
          Password
          <input type="password" name="password" value={form.password} onChange={update} required className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5" />
        </label>
        {isRegister && (
          <label className="mt-4 block text-sm font-medium text-slate-700">
            Confirm password
            <input type="password" name="confirmPassword" value={form.confirmPassword} onChange={update} required className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5" />
          </label>
        )}

        <button disabled={loading} className="btn-primary mt-6 w-full py-3">
          {loading ? 'Please wait...' : isRegister ? 'Create account' : 'Login'}
        </button>
        <p className="mt-5 text-center text-sm text-slate-600">
          {isRegister ? 'Already have an account?' : 'New to WarrantyVault?'}
          {' '}
          <Link className="font-semibold text-blue-600" to={isRegister ? '/login' : '/register'}>
            {isRegister ? 'Login' : 'Create account'}
          </Link>
        </p>
      </form>
    </main>
  );
}

export function LoginPage() {
  return <AuthForm mode="login" />;
}

export function RegisterPage() {
  return <AuthForm mode="register" />;
}
