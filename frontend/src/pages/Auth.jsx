import { useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { Ticket, Sparkles, MapPin, CalendarDays } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/Toast';

export default function Auth() {
  const { user, login, register } = useAuth();
  const toast = useToast();
  const isRegister = useLocation().pathname === '/register';
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [busy, setBusy] = useState(false);
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  if (user) return <Navigate to="/" replace />;

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await (isRegister ? register(form) : login(form));
    } catch (err) {
      toast(err.message, 'error');
      setBusy(false);
    }
  };

  return (
    <main className="mx-auto grid min-h-screen max-w-6xl items-center gap-10 px-4 py-10 lg:grid-cols-2">
      <section className="hidden lg:block">
        <p className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/5 px-3 py-1.5 text-xs font-semibold text-violet-300">
          <Sparkles size={14} /> Concerts · Conferences · Sports · Theatre
        </p>
        <h1 className="font-display text-5xl font-extrabold leading-tight text-white">
          Your next <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-orange-300 bg-clip-text text-transparent">unforgettable night</span> starts here.
        </h1>
        <p className="mt-5 max-w-md text-slate-400">Discover live events, grab your seats in seconds and manage every ticket in one beautiful place.</p>

        <div className="relative mt-12 h-56">
          <div className="absolute left-0 top-4 w-72 animate-float rounded-2xl bg-gradient-to-br from-fuchsia-600 via-pink-500 to-orange-400 p-5 shadow-2xl shadow-fuchsia-500/30">
            <p className="text-xs font-semibold uppercase tracking-widest text-white/70">Admit 2</p>
            <p className="mt-1 font-display text-2xl font-extrabold text-white">Neon Nights Live</p>
            <p className="mt-4 flex items-center gap-2 text-sm text-white/90"><MapPin size={14} />Skyline Arena</p>
            <p className="mt-1 flex items-center gap-2 text-sm text-white/90"><CalendarDays size={14} />Sat · 7:00 PM</p>
          </div>
          <div className="absolute left-44 top-24 w-64 rotate-3 rounded-2xl bg-gradient-to-br from-cyan-500 via-sky-500 to-indigo-500 p-5 shadow-2xl shadow-sky-500/30">
            <p className="text-xs font-semibold uppercase tracking-widest text-white/70">Admit 1</p>
            <p className="mt-1 font-display text-xl font-extrabold text-white">DevSummit 2027</p>
            <p className="mt-3 text-sm text-white/90">Bangalore Expo Centre</p>
          </div>
        </div>
      </section>

      <section className="glass mx-auto w-full max-w-md rounded-3xl p-8 shadow-2xl">
        <div className="mb-6 flex items-center gap-2.5 font-display text-xl font-extrabold text-white">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-violet-500 to-pink-500"><Ticket size={18} /></span>
          Eventix
        </div>
        <h2 className="font-display text-2xl font-bold text-white">{isRegister ? 'Create your account' : 'Welcome back'}</h2>
        <p className="mb-6 mt-1 text-sm text-slate-400">{isRegister ? 'Join in and start booking in under a minute.' : 'Log in to book events and manage your tickets.'}</p>

        <form onSubmit={submit} className="space-y-4">
          {isRegister && <div><label className="label">Full name</label><input className="input" required value={form.name} onChange={set('name')} placeholder="Your name" /></div>}
          <div><label className="label">Email</label><input type="email" className="input" required value={form.email} onChange={set('email')} placeholder="you@example.com" /></div>
          <div><label className="label">Password</label><input type="password" minLength={6} className="input" required value={form.password} onChange={set('password')} placeholder="At least 6 characters" /></div>
          <button className="btn-primary w-full" disabled={busy}>{busy ? 'Please wait…' : isRegister ? 'Sign up' : 'Log in'}</button>
        </form>

        {!isRegister && (
          <button type="button" onClick={() => setForm({ ...form, email: 'admin@tickets.com', password: 'Admin@123' })} className="mt-3 w-full text-center text-xs text-slate-500 hover:text-violet-300">
            Fill demo admin credentials
          </button>
        )}
        <p className="mt-6 text-center text-sm text-slate-400">
          {isRegister ? 'Already have an account?' : 'New here?'}{' '}
          <Link to={isRegister ? '/login' : '/register'} className="font-semibold text-violet-300 hover:text-violet-200">{isRegister ? 'Log in' : 'Create an account'}</Link>
        </p>
      </section>
    </main>
  );
}
