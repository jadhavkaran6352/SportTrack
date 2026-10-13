import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { 
  FaTrophy, 
  FaRunning, 
  FaUsers, 
  FaUserFriends, 
  FaCalendarAlt, 
  FaStopwatch, 
  FaTable, 
  FaMedal, 
  FaChartBar, 
  FaUserCog, 
  FaSignOutAlt, 
  FaHome,
  FaArrowLeft
} from 'react-icons/fa';

const Sidebar = ({ isOpen, onClose, logout, user }) => {
  const navigate = useNavigate();

  const navItems = [
    { name: 'Dashboard', path: '/admin/dashboard', icon: FaHome },
    { name: 'Sports', path: '/admin/sports', icon: FaRunning },
    { name: 'Tournaments', path: '/admin/tournaments', icon: FaTrophy },
    { name: 'Teams', path: '/admin/teams', icon: FaUsers },
    { name: 'Players', path: '/admin/players', icon: FaUserFriends },
    { name: 'Fixtures', path: '/admin/fixtures', icon: FaCalendarAlt },
    { name: 'Live Scores', path: '/admin/scores', icon: FaStopwatch },
    { name: 'Results & Champions', path: '/admin/results', icon: FaMedal },
    { name: 'Points Tables', path: '/admin/points-table', icon: FaTable },
    { name: 'Reports', path: '/admin/reports', icon: FaChartBar },
    { name: 'User Management', path: '/admin/users', icon: FaUserCog },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-dark/60 backdrop-blur-sm z-40 lg:hidden"
          onClick={onClose}
        ></div>
      )}

      {/* Sidebar panel */}
      <aside className={`
        fixed top-0 left-0 bottom-0 w-72 bg-slate-900 text-white z-50 flex flex-col shadow-2xl transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        {/* Brand Header */}
        <div className="h-16 px-6 flex items-center justify-between border-b border-slate-800 bg-slate-950/40">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-accent to-orange-500 flex items-center justify-center text-white shadow-lg shadow-accent/30">
              <FaTrophy className="text-xl" />
            </div>
            <div>
              <span className="font-extrabold text-lg tracking-tight text-white flex items-center gap-1.5">
                Sport<span className="text-accent">Track</span>
              </span>
              <span className="text-[10px] uppercase font-bold tracking-widest text-emerald-400 block -mt-1">
                Admin Panel
              </span>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="lg:hidden text-slate-400 hover:text-white p-1 rounded-lg"
          >
            <FaArrowLeft />
          </button>
        </div>

        {/* User Info Capsule */}
        <div className="px-4 py-4 border-b border-slate-800/80 bg-slate-950/20">
          <div className="flex items-center gap-3 px-3 py-2 rounded-xl bg-slate-800/60 border border-slate-700/50">
            <div className="w-9 h-9 rounded-full bg-primary flex items-center justify-center font-bold text-sm text-white">
              {user?.name?.charAt(0) || 'A'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-white truncate">{user?.name || 'Administrator'}</p>
              <p className="text-xs text-slate-400 truncate">{user?.email}</p>
            </div>
          </div>
        </div>

        {/* Navigation links */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto custom-scrollbar">
          <div className="px-3 pb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Management Hub
          </div>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={onClose}
                className={({ isActive }) => `
                  flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all
                  ${isActive 
                    ? 'bg-primary text-white shadow-md shadow-primary/30 font-semibold' 
                    : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'}
                `}
              >
                <Icon className="text-base flex-shrink-0" />
                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Bottom Actions */}
        <div className="p-3 border-t border-slate-800 bg-slate-950/40 space-y-1">
          <button
            onClick={() => { navigate('/user/dashboard'); onClose(); }}
            className="w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition"
          >
            <FaArrowLeft className="text-sm text-emerald-400" />
            <span>Switch to Public View</span>
          </button>
          <button
            onClick={() => { logout(); navigate('/'); }}
            className="w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-xs font-medium text-rose-400 hover:bg-rose-500/10 transition"
          >
            <FaSignOutAlt className="text-sm" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
