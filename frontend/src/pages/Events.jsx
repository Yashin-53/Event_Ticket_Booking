import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, SlidersHorizontal, CalendarX2, LayoutGrid } from 'lucide-react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/Toast';
import { CATEGORIES } from '../utils';
import EventCard from '../components/EventCard';
import BookModal from '../components/BookModal';

const initial = { q: '', category: '', minPrice: '', maxPrice: '', from: '', to: '' };

export default function Events() {
  const { user } = useAuth();
  const toast = useToast();
  const [filters, setFilters] = useState(initial);
  const [showFilters, setShowFilters] = useState(false);
  const [events, setEvents] = useState(null);
  const [booking, setBooking] = useState(null);
  const set = (key) => (e) => setFilters({ ...filters, [key]: e.target.value });

  const load = useCallback(async () => {
    const active = Object.values(filters).some(Boolean);
    const params = {
      ...filters,
      from: filters.from && new Date(`${filters.from}T00:00:00`).toISOString(),
      to: filters.to && new Date(`${filters.to}T23:59:59`).toISOString(),
    };
    try {
      setEvents(await api(active ? '/events/search' : '/events', { params: active ? params : undefined }));
    } catch (err) {
      toast(err.message, 'error');
      setEvents([]);
    }
  }, [filters, toast]);

  useEffect(() => {
    const timer = setTimeout(load, 300);
    return () => clearTimeout(timer);
  }, [load]);

  const onBooked = () => {
    setBooking(null);
    load();
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <section className="mb-8">
        <p className="text-sm font-medium text-violet-300">Hey {user.name.split(' ')[0]} 👋</p>
        <h1 className="mt-1 font-display text-3xl font-extrabold text-white sm:text-4xl">
          Find your next <span className="bg-gradient-to-r from-violet-400 to-pink-400 bg-clip-text text-transparent">experience</span>
        </h1>
        <p className="mt-2 text-slate-400">{events ? `${events.length} upcoming event${events.length === 1 ? '' : 's'} waiting for you.` : 'Loading events…'}</p>
      </section>

      <section className="glass mb-8 rounded-2xl p-4">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3.5 top-3 text-slate-500" />
            <input className="input !pl-10" placeholder="Search by event name or venue…" value={filters.q} onChange={set('q')} />
          </div>
          <button className={`btn-ghost ${showFilters ? '!border-violet-400/50' : ''}`} onClick={() => setShowFilters(!showFilters)}>
            <SlidersHorizontal size={16} /> Filters
          </button>
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          <button onClick={() => setFilters({ ...filters, category: '' })} className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium transition ${!filters.category ? 'bg-white text-slate-900' : 'bg-white/5 text-slate-300 hover:bg-white/10'}`}>
            <LayoutGrid size={14} /> All
          </button>
          {Object.entries(CATEGORIES).map(([key, c]) => (
            <button key={key} onClick={() => setFilters({ ...filters, category: filters.category === key ? '' : key })} className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium transition ${filters.category === key ? 'bg-white text-slate-900' : 'bg-white/5 text-slate-300 hover:bg-white/10'}`}>
              <c.icon size={14} /> {c.label}
            </button>
          ))}
        </div>

        {showFilters && (
          <div className="mt-4 grid animate-rise gap-3 border-t border-white/10 pt-4 sm:grid-cols-2 lg:grid-cols-5">
            <div><label className="label">Min price (₹)</label><input type="number" min="0" className="input" value={filters.minPrice} onChange={set('minPrice')} /></div>
            <div><label className="label">Max price (₹)</label><input type="number" min="0" className="input" value={filters.maxPrice} onChange={set('maxPrice')} /></div>
            <div><label className="label">From date</label><input type="date" className="input" value={filters.from} onChange={set('from')} /></div>
            <div><label className="label">To date</label><input type="date" className="input" value={filters.to} onChange={set('to')} /></div>
            <div className="flex items-end"><button className="btn-ghost w-full" onClick={() => setFilters(initial)}>Clear all</button></div>
          </div>
        )}
      </section>

      {events === null ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => <div key={i} className="glass h-96 animate-pulse rounded-2xl" />)}
        </div>
      ) : events.length === 0 ? (
        <div className="glass rounded-2xl py-20 text-center">
          <CalendarX2 className="mx-auto mb-3 text-slate-500" size={44} />
          <p className="font-display text-lg font-bold text-white">No events match your search</p>
          <p className="mt-1 text-sm text-slate-400">Try changing or clearing your filters.</p>
          <button className="btn-ghost mx-auto mt-5" onClick={() => setFilters(initial)}>Reset filters</button>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((event, i) => <EventCard key={event._id} event={event} index={i} onBook={setBooking} />)}
        </div>
      )}

      <p className="mt-10 text-center text-sm text-slate-500">Booked something? <Link to="/bookings" className="text-violet-300 hover:text-violet-200">See your tickets →</Link></p>

      {booking && <BookModal event={booking} onClose={() => setBooking(null)} onBooked={onBooked} />}
    </main>
  );
}
