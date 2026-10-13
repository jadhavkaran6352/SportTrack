import React, { useContext, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { 
  FaUserCircle, 
  FaBars, 
  FaTimes, 
  FaShieldAlt,
  FaStopwatch
} from 'react-icons/fa';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setMobileMenuOpen(false);
  };

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Tournaments', path: '/tournaments' },
    { name: 'Live Matches', path: '/matches' },
    { name: 'Teams & Squads', path: '/teams' },
    { name: 'Points Table', path: '/points-table' },
  ];

  return (
    <nav className="bg-slate-900 border-b border-slate-800 text-white sticky top-0 z-40 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          
          {/* Cricket Brand Logo */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center text-white text-xl shadow-md shadow-accent/25 group-hover:scale-105 transition-transform">
              🏏
            </div>
            <div className="flex flex-col">
              <span className="font-extrabold text-xl tracking-tight text-white flex items-center">
                Cric<span className="text-accent">Track</span>
              </span>
              <span className="text-[9px] uppercase tracking-widest text-slate-400 font-semibold -mt-1">
                Cricket Tournament Hub
              </span>
            </div>
          </Link>

          {/* Clean Desktop Navigation Links */}
          <div className="hidden md:flex items-center space-x-1 bg-slate-800/60 p-1 rounded-xl border border-slate-700/60">
            {navLinks.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                className={({ isActive }) => `
                  px-4 py-1.5 rounded-lg text-xs font-bold transition-all
                  ${isActive 
                    ? 'bg-primary text-white shadow-sm' 
                    : 'text-slate-300 hover:text-white hover:bg-slate-700/50'}
                `}
              >
                {link.name}
              </NavLink>
            ))}
          </div>

          {/* Right Action / Auth Buttons */}
          <div className="hidden sm:flex items-center space-x-3">
            {user ? (
              <div className="flex items-center space-x-2.5">
                {user.role === 'admin' && (
                  <Link
                    to="/admin/dashboard"
                    className="flex items-center gap-1.5 bg-accent hover:bg-orange-600 text-white text-xs font-bold px-3.5 py-2 rounded-xl shadow-sm transition"
                  >
                    <FaShieldAlt className="text-xs" />
                    <span>Admin Panel</span>
                  </Link>
                )}

                <Link 
                  to="/user/dashboard"
                  className="flex items-center gap-2 text-xs font-bold text-slate-200 hover:text-white bg-slate-800 hover:bg-slate-700 px-3.5 py-2 rounded-xl transition border border-slate-700"
                >
                  <FaUserCircle className="text-sm text-primary" />
                  <span className="max-w-[110px] truncate">{user.name}</span>
                </Link>

                <button 
                  onClick={handleLogout}
                  className="text-xs font-bold text-slate-400 hover:text-rose-400 hover:bg-slate-800 px-3 py-2 rounded-xl transition"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Link 
                  to="/login" 
                  className="text-xs font-bold text-slate-200 hover:text-white px-4 py-2 rounded-xl hover:bg-slate-800 transition"
                >
                  Login
                </Link>
                <Link 
                  to="/register" 
                  className="bg-primary hover:bg-blue-900 text-white text-xs font-bold px-4 py-2 rounded-xl shadow-sm transition"
                >
                  Register
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Hamburger button */}
          <div className="flex md:hidden items-center">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800 focus:outline-none"
            >
              {mobileMenuOpen ? <FaTimes className="text-lg" /> : <FaBars className="text-lg" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-slate-900 border-b border-slate-800 px-4 pt-2 pb-5 space-y-2 animate-in slide-in-from-top duration-150">
          <div className="space-y-1">
            {navLinks.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) => `
                  block px-3.5 py-2 rounded-xl text-xs font-bold transition
                  ${isActive ? 'bg-primary text-white' : 'text-slate-300 hover:bg-slate-800'}
                `}
              >
                {link.name}
              </NavLink>
            ))}
          </div>

          <div className="pt-3 border-t border-slate-800 space-y-2">
            {user ? (
              <>
                <div className="flex items-center justify-between px-2 py-1 text-xs">
                  <span className="text-slate-400">Signed in as: <strong className="text-white">{user.name}</strong></span>
                  <span className="text-[10px] uppercase font-bold bg-primary/20 text-primary px-2 py-0.5 rounded">{user.role}</span>
                </div>
                {user.role === 'admin' && (
                  <Link
                    to="/admin/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block w-full text-center bg-accent text-white text-xs font-bold py-2 rounded-xl"
                  >
                    Go to Admin Dashboard
                  </Link>
                )}
                <Link
                  to="/user/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block w-full text-center bg-slate-800 text-white text-xs font-bold py-2 rounded-xl"
                >
                  My Dashboard
                </Link>
                <button
                  onClick={handleLogout}
                  className="block w-full text-center text-rose-400 text-xs font-bold py-2 rounded-xl bg-rose-500/10"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2 pt-1">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-center bg-slate-800 text-white text-xs font-bold py-2.5 rounded-xl"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-center bg-primary text-white text-xs font-bold py-2.5 rounded-xl"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
