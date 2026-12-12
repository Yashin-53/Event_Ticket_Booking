import { useState } from 'react';
import Modal from './Modal';
import { CATEGORIES, toLocalInput } from '../utils';

const empty = { code: '', name: '', venue: '', category: 'concert', date: '', price: '', seats: '' };

export default function EventForm({ event, onSubmit, onClose }) {
  const editing = Boolean(event);
  const [form, setForm] = useState(editing ? { ...event, date: toLocalInput(event.date) } : empty);
  const [busy, setBusy] = useState(false);
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    const body = { code: form.code, name: form.name, venue: form.venue, category: form.category, date: new Date(form.date).toISOString(), price: Number(form.price) };
    if (!editing) body.seats = Number(form.seats);
    const ok = await onSubmit(body);
    if (!ok) setBusy(false);
  };

  return (
    <Modal title={editing ? 'Edit event' : 'Add new event'} onClose={onClose}>
      <form onSubmit={submit} className="space-y-3.5">
        <div className="grid grid-cols-3 gap-3">
          <div><label className="label">Code</label><input className="input" required value={form.code} onChange={set('code')} placeholder="CON-009" /></div>
          <div className="col-span-2"><label className="label">Name</label><input className="input" required value={form.name} onChange={set('name')} placeholder="Event name" /></div>
        </div>
        <div><label className="label">Venue</label><input className="input" required value={form.venue} onChange={set('venue')} placeholder="Where is it happening?" /></div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Category</label>
            <select className="input" value={form.category} onChange={set('category')}>
              {Object.entries(CATEGORIES).map(([key, c]) => <option key={key} value={key} className="bg-panel">{c.label}</option>)}
            </select>
          </div>
          <div><label className="label">Date & time</label><input type="datetime-local" className="input" required value={form.date} onChange={set('date')} /></div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div><label className="label">Ticket price (₹)</label><input type="number" min="0" step="any" className="input" required value={form.price} onChange={set('price')} /></div>
          {!editing && <div><label className="label">Seats</label><input type="number" min="1" step="1" className="input" required value={form.seats} onChange={set('seats')} /></div>}
        </div>
        {editing && <p className="text-xs text-slate-500">Seat count is changed with the “Add seats” action.</p>}
        <button className="btn-primary w-full" disabled={busy}>{busy ? 'Saving…' : editing ? 'Save changes' : 'Create event'}</button>
      </form>
    </Modal>
  );
}
