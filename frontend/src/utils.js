import { Music, Presentation, Trophy, Drama } from 'lucide-react';

export const CATEGORIES = {
  concert: { label: 'Concert', icon: Music, gradient: 'from-fuchsia-600 via-pink-500 to-orange-400', chip: 'text-pink-300 bg-pink-500/10' },
  conference: { label: 'Conference', icon: Presentation, gradient: 'from-cyan-500 via-sky-500 to-indigo-500', chip: 'text-cyan-300 bg-cyan-500/10' },
  sports: { label: 'Sports', icon: Trophy, gradient: 'from-emerald-500 via-teal-500 to-cyan-500', chip: 'text-emerald-300 bg-emerald-500/10' },
  theatre: { label: 'Theatre', icon: Drama, gradient: 'from-amber-500 via-orange-500 to-rose-500', chip: 'text-amber-300 bg-amber-500/10' },
};

export const money = (n) => `₹${Number(n).toLocaleString('en-IN')}`;

export const formatDate = (d) =>
  new Date(d).toLocaleString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });

export const hasStarted = (d) => new Date(d) <= new Date();

export const startsIn = (d) => {
  const ms = new Date(d) - new Date();
  if (ms <= 0) return 'Started';
  const hours = Math.floor(ms / 36e5);
  if (hours < 1) return 'Starts soon';
  if (hours < 24) return `In ${hours}h`;
  const days = Math.floor(hours / 24);
  return `In ${days} day${days > 1 ? 's' : ''}`;
};

export const toLocalInput = (d) => {
  const date = new Date(d);
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 16);
};
