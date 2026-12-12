import { NavLink, Link } from 'react-router-dom';
import { Ticket, Compass, BookMarked, ShieldCheck, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const link = ({ isActive }) =>
  `flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition ${isActive ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-white'}`;

export default function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  return (
    <header className="glass sticky top-0 z-40 border-x-0 border-t-0">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        <Link to="/" className="flex items-center gap-2 font-display text-lg font-extrabold text-white">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-violet-500 to-pink-500"><Ticket size={17} /></span>
          <span className="hidden sm:inline">Eventix</span>
        </Link>
        <nav className="flex items-center gap-1">
          <NavLink to="/" end className={link}><Compass size={16} /><span className="hidden sm:inline">Discover</span></NavLink>
          <NavLink to="/bookings" className={link}><BookMarked size={16} /><span className="hidden sm:inline">My Bookings</span></NavLink>
          {isAdmin && <NavLink to="/admin" className={link}><ShieldCheck size={16} /><span className="hidden sm:inline">Admin</span></NavLink>}
        </nav>
        <div className="flex items-center gap-3">
          <div className="hidden text-right leading-tight md:block">
            <p className="text-sm font-semibold text-white">{user.name}</p>
            <p className="text-xs capitalize text-slate-400">{user.role}</p>
          </div>
          <button onClick={logout} className="btn-ghost !px-3" aria-label="Log out"><LogOut size={16} /></button>
        </div>
      </div>
    </header>
  );
}
