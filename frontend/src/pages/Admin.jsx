import { useCallback, useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Armchair, CalendarClock, Ticket, LayoutList } from 'lucide-react';
import { api } from '../api';
import { useToast } from '../context/Toast';
import { CATEGORIES, money, formatDate } from '../utils';
import Modal from '../components/Modal';
import EventForm from '../components/EventForm';

export default function Admin() {
  const toast = useToast();
  const [events, setEvents] = useState(null);
  const [modal, setModal] = useState(null); // { type: 'form' | 'seats' | 'delete', event? }
  const [seats, setSeats] = useState('');

  const load = useCallback(() => api('/events').then(setEvents).catch((err) => toast(err.message, 'error')), [toast]);
  useEffect(() => { load(); }, [load]);

  const run = async (action, success) => {
    try {
      await action();
      toast(success);
      setModal(null);
      load();
      return true;
    } catch (err) {
      toast(err.message, 'error');
      return false;
    }
  };

  const saveEvent = (body) =>
    modal.event
      ? run(() => api(`/events/${modal.event._id}`, { method: 'PUT', body }), 'Event updated')
      : run(() => api('/events', { method: 'POST', body }), 'Event created');

  const addSeats = (e) => {
    e.preventDefault();
    run(() => api(`/events/${modal.event._id}/add-seats`, { method: 'POST', body: { seats: Number(seats) } }), `Added ${seats} seats`).then(() => setSeats(''));
  };

  const totals = (events || []).reduce((t, e) => ({ sold: t.sold + e.totalSeats - e.seatsAvailable, left: t.left + e.seatsAvailable }), { sold: 0, left: 0 });
  const stats = [
    { label: 'Upcoming events', value: events?.length ?? '–', icon: CalendarClock, color: 'text-violet-300' },
    { label: 'Tickets sold', value: events ? totals.sold : '–', icon: Ticket, color: 'text-pink-300' },
    { label: 'Seats remaining', value: events ? totals.left : '–', icon: Armchair, color: 'text-cyan-300' },
  ];

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-white">Admin Console</h1>
          <p className="mt-1 text-slate-400">Create, update and manage your events.</p>
        </div>
        <button className="btn-primary" onClick={() => setModal({ type: 'form' })}><Plus size={16} /> Add event</button>
      </div>

      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        {stats.map((s) => (
          <div key={s.label} className="glass flex items-center gap-4 rounded-2xl p-5">
            <s.icon className={s.color} size={28} />
            <div><p className="font-display text-2xl font-extrabold text-white">{s.value}</p><p className="text-xs text-slate-400">{s.label}</p></div>
          </div>
        ))}
      </div>

      <div className="glass overflow-x-auto rounded-2xl">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-white/10 text-xs uppercase tracking-wide text-slate-400">
            <tr><th className="p-4">Event</th><th className="p-4">When</th><th className="p-4">Price</th><th className="p-4">Seats</th><th className="p-4 text-right">Actions</th></tr>
          </thead>
          <tbody>
            {events?.map((e) => {
              const cat = CATEGORIES[e.category];
              return (
                <tr key={e._id} className="border-b border-white/5 last:border-0 hover:bg-white/[0.03]">
                  <td className="p-4">
                    <p className="font-semibold text-white">{e.name}</p>
                    <p className="mt-0.5 flex items-center gap-2 text-xs text-slate-400">
                      <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono">{e.code}</span>
                      <span className={`rounded-full px-2 py-0.5 ${cat.chip}`}>{cat.label}</span>
                      {e.venue}
                    </p>
                  </td>
                  <td className="p-4 text-slate-300">{formatDate(e.date)}</td>
                  <td className="p-4 font-semibold text-white">{money(e.price)}</td>
                  <td className="p-4 text-slate-300">{e.seatsAvailable} / {e.totalSeats}</td>
                  <td className="p-4">
                    <div className="flex justify-end gap-2">
                      <button className="btn-ghost !p-2" title="Add seats" onClick={() => setModal({ type: 'seats', event: e })}><Armchair size={15} /></button>
                      <button className="btn-ghost !p-2" title="Edit" onClick={() => setModal({ type: 'form', event: e })}><Pencil size={15} /></button>
                      <button className="btn-danger !p-2" title="Delete" onClick={() => setModal({ type: 'delete', event: e })}><Trash2 size={15} /></button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {events?.length === 0 && (
          <div className="py-14 text-center text-slate-400"><LayoutList className="mx-auto mb-2" size={32} />No upcoming events. Add your first one!</div>
        )}
      </div>

      {modal?.type === 'form' && <EventForm event={modal.event} onSubmit={saveEvent} onClose={() => setModal(null)} />}

      {modal?.type === 'seats' && (
        <Modal title="Add seats" onClose={() => setModal(null)}>
          <p className="mb-4 text-sm text-slate-400">{modal.event.name} currently has <b className="text-white">{modal.event.seatsAvailable}</b> seats available.</p>
          <form onSubmit={addSeats} className="space-y-4">
            <div><label className="label">Seats to add</label><input type="number" min="1" step="1" required autoFocus className="input" value={seats} onChange={(e) => setSeats(e.target.value)} /></div>
            <button className="btn-primary w-full">Add seats</button>
          </form>
        </Modal>
      )}

      {modal?.type === 'delete' && (
        <Modal title="Delete this event?" onClose={() => setModal(null)}>
          <p className="text-sm text-slate-300"><b className="text-white">{modal.event.name}</b> will be removed and all its confirmed bookings will be cancelled.</p>
          <div className="mt-6 flex gap-3">
            <button className="btn-ghost flex-1" onClick={() => setModal(null)}>Keep event</button>
            <button className="btn-danger flex-1" onClick={() => run(() => api(`/events/${modal.event._id}`, { method: 'DELETE' }), 'Event deleted')}>Delete</button>
          </div>
        </Modal>
      )}
    </main>
  );
}
