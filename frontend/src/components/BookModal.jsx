import { useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import Modal from './Modal';
import { api } from '../api';
import { useToast } from '../context/Toast';
import { money, formatDate } from '../utils';

export default function BookModal({ event, onClose, onBooked }) {
  const [tickets, setTickets] = useState(1);
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  const max = Math.min(event.seatsAvailable, 10);

  const confirm = async () => {
    setBusy(true);
    try {
      await api(`/events/${event._id}/book`, { method: 'POST', body: { tickets } });
      toast(`Booked ${tickets} ticket${tickets > 1 ? 's' : ''} for ${event.name} 🎉`);
      onBooked();
    } catch (err) {
      toast(err.message, 'error');
      setBusy(false);
      onBooked();
    }
  };

  return (
    <Modal title="Book your tickets" onClose={onClose}>
      <p className="font-display text-xl font-bold text-white">{event.name}</p>
      <p className="mt-1 text-sm text-slate-400">{event.venue} · {formatDate(event.date)}</p>

      <div className="my-6 flex items-center justify-between rounded-2xl bg-white/5 p-4">
        <span className="text-sm text-slate-300">Tickets</span>
        <div className="flex items-center gap-4">
          <button className="btn-ghost !p-2" disabled={tickets <= 1} onClick={() => setTickets(tickets - 1)} aria-label="Fewer tickets"><Minus size={16} /></button>
          <span className="w-6 text-center font-display text-2xl font-extrabold text-white">{tickets}</span>
          <button className="btn-ghost !p-2" disabled={tickets >= max} onClick={() => setTickets(tickets + 1)} aria-label="More tickets"><Plus size={16} /></button>
        </div>
      </div>

      <div className="mb-5 flex items-end justify-between">
        <span className="text-sm text-slate-400">{tickets} × {money(event.price)}</span>
        <span className="font-display text-3xl font-extrabold text-white">{money(event.price * tickets)}</span>
      </div>
      <button className="btn-primary w-full" disabled={busy} onClick={confirm}>{busy ? 'Booking…' : 'Confirm booking'}</button>
    </Modal>
  );
}
