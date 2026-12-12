import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, CalendarDays, Ticket } from 'lucide-react';
import { api } from '../api';
import { useToast } from '../context/Toast';
import { CATEGORIES, money, formatDate, hasStarted } from '../utils';
import Modal from '../components/Modal';

const TABS = ['all', 'confirmed', 'cancelled'];

export default function MyBookings() {
  const toast = useToast();
  const [bookings, setBookings] = useState(null);
  const [tab, setTab] = useState('all');
  const [toCancel, setToCancel] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => api('/bookings/me').then(setBookings).catch((err) => toast(err.message, 'error')), [toast]);
  useEffect(() => { load(); }, [load]);

  const cancel = async () => {
    setBusy(true);
    try {
      await api(`/bookings/${toCancel._id}/cancel`, { method: 'POST' });
      toast('Booking cancelled. Your seats were released.');
    } catch (err) {
      toast(err.message, 'error');
    }
    setBusy(false);
    setToCancel(null);
    load();
  };

  const shown = bookings?.filter((b) => tab === 'all' || b.status === tab);

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="font-display text-3xl font-extrabold text-white">My Bookings</h1>
      <p className="mb-6 mt-1 text-slate-400">All your tickets in one place.</p>

      <div className="mb-6 flex gap-2">
        {TABS.map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`rounded-full px-4 py-1.5 text-sm font-medium capitalize transition ${tab === t ? 'bg-white text-slate-900' : 'bg-white/5 text-slate-300 hover:bg-white/10'}`}>{t}</button>
        ))}
      </div>

      {shown === undefined || bookings === null ? (
        <div className="space-y-4">{[...Array(3)].map((_, i) => <div key={i} className="glass h-32 animate-pulse rounded-2xl" />)}</div>
      ) : shown.length === 0 ? (
        <div className="glass rounded-2xl py-16 text-center">
          <Ticket className="mx-auto mb-3 text-slate-500" size={44} />
          <p className="font-display text-lg font-bold text-white">No bookings here yet</p>
          <Link to="/" className="btn-primary mx-auto mt-5 w-fit">Explore events</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {shown.map((b, i) => {
            const cat = CATEGORIES[b.event.category];
            const cancelled = b.status === 'cancelled';
            const canCancel = !cancelled && !b.event.deleted && !hasStarted(b.event.date);
            return (
              <article key={b._id} className={`glass flex animate-rise overflow-hidden rounded-2xl ${cancelled ? 'opacity-60' : ''}`} style={{ animationDelay: `${i * 50}ms` }}>
                <div className={`flex w-20 shrink-0 flex-col items-center justify-center gap-1 bg-gradient-to-b ${cancelled ? 'from-slate-600 to-slate-700' : cat.gradient} text-white sm:w-24`}>
                  <cat.icon size={26} />
                  <span className="font-display text-2xl font-extrabold">{b.tickets}</span>
                  <span className="text-[10px] font-semibold uppercase tracking-widest">ticket{b.tickets > 1 ? 's' : ''}</span>
                </div>
                <div className="flex flex-1 flex-col justify-between gap-4 border-l border-dashed border-white/20 p-4 sm:flex-row sm:items-center sm:p-5">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-lg font-bold text-white">{b.event.name}</h3>
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${cancelled ? 'bg-rose-500/15 text-rose-300' : 'bg-emerald-500/15 text-emerald-300'}`}>{b.status}</span>
                    </div>
                    <p className="flex items-center gap-2 text-sm text-slate-400"><MapPin size={14} />{b.event.venue}</p>
                    <p className="flex items-center gap-2 text-sm text-slate-400"><CalendarDays size={14} />{formatDate(b.event.date)}</p>
                    <p className="text-xs text-slate-500">Booked on {new Date(b.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                  </div>
                  <div className="flex items-center gap-4 sm:flex-col sm:items-end">
                    <p className="font-display text-xl font-extrabold text-white">{money(b.totalPrice)}</p>
                    {canCancel && <button className="btn-danger !py-2" onClick={() => setToCancel(b)}>Cancel</button>}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {toCancel && (
        <Modal title="Cancel this booking?" onClose={() => setToCancel(null)}>
          <p className="text-sm text-slate-300">
            {toCancel.tickets} ticket{toCancel.tickets > 1 ? 's' : ''} for <b className="text-white">{toCancel.event.name}</b> will be cancelled and the seats released. This can’t be undone.
          </p>
          <div className="mt-6 flex gap-3">
            <button className="btn-ghost flex-1" onClick={() => setToCancel(null)}>Keep booking</button>
            <button className="btn-danger flex-1" disabled={busy} onClick={cancel}>{busy ? 'Cancelling…' : 'Yes, cancel'}</button>
          </div>
        </Modal>
      )}
    </main>
  );
}
