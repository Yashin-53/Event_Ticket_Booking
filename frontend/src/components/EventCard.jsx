import { MapPin, CalendarDays, Armchair, Flame } from 'lucide-react';
import { CATEGORIES, money, formatDate, hasStarted, startsIn } from '../utils';

export default function EventCard({ event, onBook, index = 0 }) {
  const cat = CATEGORIES[event.category];
  const Icon = cat.icon;
  const started = hasStarted(event.date);
  const soldOut = event.seatsAvailable === 0;
  const sold = Math.round(((event.totalSeats - event.seatsAvailable) / event.totalSeats) * 100);
  const almost = !soldOut && event.seatsAvailable <= Math.max(5, event.totalSeats * 0.15);
  const label = started ? 'Event started' : soldOut ? 'Sold out' : 'Book tickets';

  return (
    <article className="glass group animate-rise overflow-hidden rounded-2xl transition hover:-translate-y-1 hover:border-white/20" style={{ animationDelay: `${index * 60}ms` }}>
      <div className={`relative flex h-36 items-end justify-between bg-gradient-to-br ${cat.gradient} p-4`}>
        <Icon className="absolute -right-3 -top-3 text-white/20 transition group-hover:rotate-12 group-hover:scale-110" size={120} strokeWidth={1.2} />
        <span className="relative rounded-full bg-black/30 px-3 py-1 text-xs font-semibold text-white backdrop-blur">{cat.label}</span>
        <span className="relative rounded-full bg-white px-3 py-1 text-xs font-bold text-slate-900">{startsIn(event.date)}</span>
      </div>

      <div className="relative p-5">
        <span className="absolute -left-2.5 -top-2.5 h-5 w-5 rounded-full bg-ink" />
        <span className="absolute -right-2.5 -top-2.5 h-5 w-5 rounded-full bg-ink" />
        <h3 className="font-display text-lg font-bold leading-snug text-white">{event.name}</h3>
        <div className="mt-3 space-y-1.5 text-sm text-slate-400">
          <p className="flex items-center gap-2"><MapPin size={14} className="shrink-0" />{event.venue}</p>
          <p className="flex items-center gap-2"><CalendarDays size={14} className="shrink-0" />{formatDate(event.date)}</p>
        </div>

        <div className="mt-4">
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <span className={`flex items-center gap-1.5 ${almost ? 'font-semibold text-orange-300' : 'text-slate-400'}`}>
              {almost ? <Flame size={13} /> : <Armchair size={13} />}
              {soldOut ? 'No seats left' : almost ? `Only ${event.seatsAvailable} left!` : `${event.seatsAvailable} seats left`}
            </span>
            <span className="text-slate-500">{sold}% sold</span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
            <div className={`h-full rounded-full bg-gradient-to-r ${cat.gradient}`} style={{ width: `${sold}%` }} />
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-dashed border-white/10 pt-4">
          <div>
            <p className="text-xs text-slate-500">per ticket</p>
            <p className="font-display text-xl font-extrabold text-white">{money(event.price)}</p>
          </div>
          <button className="btn-primary" disabled={started || soldOut} onClick={() => onBook(event)}>{label}</button>
        </div>
      </div>
    </article>
  );
}
