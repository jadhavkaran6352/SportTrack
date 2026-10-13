import React, { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { FaUserCircle, FaEnvelope, FaShieldAlt, FaCalendarAlt, FaArrowLeft, FaSignOutAlt } from 'react-icons/fa';

const Profile = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  if (!user) {
    navigate('/login');
    return null;
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Back Button */}
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-2 text-xs font-bold text-gray-500 hover:text-primary transition"
      >
        <FaArrowLeft />
        <span>Go Back</span>
      </button>

      {/* Profile Card */}
      <div className="bg-white rounded-3xl p-8 sm:p-10 border border-gray-100 shadow-xl space-y-8">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 pb-8 border-b border-gray-100">
          <div className="w-24 h-24 rounded-3xl bg-gradient-to-tr from-primary to-blue-700 text-white flex items-center justify-center text-4xl font-extrabold shadow-lg shadow-primary/20">
            {user.name?.charAt(0) || 'U'}
          </div>
          <div className="space-y-1.5 text-center sm:text-left">
            <div className="flex items-center justify-center sm:justify-start gap-2">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-dark">{user.name}</h1>
              <span className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                user.role === 'admin' ? 'bg-accent/10 text-accent' : 'bg-emerald-50 text-emerald-600'
              }`}>
                {user.role}
              </span>
            </div>
            <p className="text-sm text-gray-500 flex items-center justify-center sm:justify-start gap-1.5">
              <FaEnvelope className="text-gray-400" />
              <span>{user.email}</span>
            </p>
          </div>
        </div>

        {/* Account Details */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="p-5 rounded-2xl bg-gray-50/70 border border-gray-100 space-y-1">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Account Role</span>
            <p className="font-extrabold text-base text-dark capitalize">{user.role}</p>
            <p className="text-xs text-gray-500">
              {user.role === 'admin' ? 'Full management privileges over sports and tournaments' : 'Read-only spectator and follower privileges'}
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-gray-50/70 border border-gray-100 space-y-1">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Authentication Type</span>
            <p className="font-extrabold text-base text-dark">JWT Encrypted Session</p>
            <p className="text-xs text-gray-500">Secured with bcrypt password hashing.</p>
          </div>
        </div>

        {/* Actions */}
        <div className="pt-4 flex flex-wrap gap-4">
          {user.role === 'admin' && (
            <button
              onClick={() => navigate('/admin/dashboard')}
              className="bg-primary hover:bg-blue-900 text-white font-bold text-xs py-3 px-6 rounded-xl shadow-md transition"
            >
              Open Admin Management Dashboard
            </button>
          )}
          <button
            onClick={() => navigate('/user/dashboard')}
            className="bg-gray-100 hover:bg-gray-200 text-dark font-bold text-xs py-3 px-6 rounded-xl transition"
          >
            Go to User Dashboard
          </button>
          <button
            onClick={() => { logout(); navigate('/'); }}
            className="bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold text-xs py-3 px-6 rounded-xl transition flex items-center gap-2"
          >
            <FaSignOutAlt />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

    </div>
  );
};

export default Profile;
