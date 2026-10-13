import React, { useState, useContext } from 'react';
import { Outlet, useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import Sidebar from '../components/Sidebar';
import { FaBars, FaTrophy, FaSignOutAlt, FaExternalLinkAlt } from 'react-icons/fa';

const AdminLayout = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-100 flex">
      {/* Sidebar */}
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        logout={logout}
        user={user}
      />

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-72 flex flex-col min-w-0">
        
        {/* Top Navbar */}
        <header className="h-16 bg-white border-b border-gray-200 sticky top-0 z-30 px-4 sm:px-8 flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl text-gray-600 hover:bg-gray-100 transition"
            >
              <FaBars className="text-lg" />
            </button>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 hidden sm:inline">
              SportTrack Administration Portal
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/user/dashboard"
              className="text-xs font-bold text-slate-600 hover:text-primary bg-slate-50 hover:bg-slate-100 px-3.5 py-1.5 rounded-xl border border-gray-200 transition flex items-center gap-1.5"
            >
              <FaExternalLinkAlt className="text-[10px] text-emerald-600" />
              <span>Public View</span>
            </Link>

            <div className="flex items-center gap-2.5 pl-3 border-l border-gray-200">
              <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center font-bold text-xs">
                {user?.name?.charAt(0) || 'A'}
              </div>
              <span className="text-xs font-extrabold text-dark hidden sm:inline">{user?.name}</span>
            </div>
          </div>
        </header>

        {/* Content View */}
        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
