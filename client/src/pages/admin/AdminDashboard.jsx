import React, { useState, useEffect, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { 
  FaTrophy, 
  FaRunning, 
  FaUsers, 
  FaUserFriends, 
  FaCalendarAlt, 
  FaMedal, 
  FaPlus,
  FaArrowRight,
  FaCheckCircle,
  FaClock,
  FaChartBar,
  FaUserCog
} from 'react-icons/fa';
import { userService } from '../../services/userService';
import LoadingSpinner from '../../components/LoadingSpinner';
import Badge from '../../components/Badge';

const AdminDashboard = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadStats = async () => {
      try {
        const data = await userService.getStats();
        setStats(data);
      } catch (err) {
        console.error('Error fetching admin stats:', err);
      } finally {
        setLoading(false);
      }
    };
    loadStats();
  }, []);

  if (loading) return <LoadingSpinner text="Loading Admin Management Data..." />;

  const statCards = [
    { title: 'Sports', value: stats?.totalSports || 0, icon: FaRunning, color: 'text-blue-600', bg: 'bg-blue-50', link: '/admin/sports' },
    { title: 'Tournaments', value: stats?.totalTournaments || 0, icon: FaTrophy, color: 'text-amber-600', bg: 'bg-amber-50', link: '/admin/tournaments' },
    { title: 'Teams', value: stats?.totalTeams || 0, icon: FaUsers, color: 'text-emerald-600', bg: 'bg-emerald-50', link: '/admin/teams' },
    { title: 'Players', value: stats?.totalPlayers || 0, icon: FaUserFriends, color: 'text-purple-600', bg: 'bg-purple-50', link: '/admin/players' },
    { title: 'Total Matches', value: stats?.totalMatches || 0, icon: FaCalendarAlt, color: 'text-rose-600', bg: 'bg-rose-50', link: '/admin/fixtures' },
    { title: 'Completed', value: stats?.completedMatches || 0, icon: FaCheckCircle, color: 'text-teal-600', bg: 'bg-teal-50', link: '/admin/results' },
  ];

  return (
    <div className="space-y-8">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-primary to-slate-900 text-white rounded-3xl p-8 sm:p-10 shadow-xl relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="space-y-2">
          <span className="text-xs font-bold text-accent uppercase tracking-wider">Administration Console</span>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Tournament Command Center
          </h1>
          <p className="text-sm text-slate-300">
            Welcome, Administrator {user?.name}. You have full control over sports, tournaments, teams, players, fixtures, and score tracking.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            to="/admin/tournaments"
            className="bg-accent hover:bg-orange-600 text-white text-xs font-bold px-5 py-2.5 rounded-xl shadow-lg shadow-accent/25 transition flex items-center gap-2"
          >
            <FaPlus className="text-xs" />
            <span>Manage Tournaments</span>
          </Link>
          <Link
            to="/admin/sports"
            className="bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold px-5 py-2.5 rounded-xl border border-slate-700 transition flex items-center gap-2"
          >
            <FaRunning className="text-xs text-emerald-400" />
            <span>Manage Sports</span>
          </Link>
        </div>
      </div>

      {/* 6 Real Database Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {statCards.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <Link
              key={idx}
              to={stat.link}
              className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all space-y-2 block group"
            >
              <div className={`w-10 h-10 rounded-xl ${stat.bg} ${stat.color} flex items-center justify-center text-lg font-bold group-hover:scale-105 transition-transform`}>
                <Icon />
              </div>
              <div>
                <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block truncate">{stat.title}</span>
                <h3 className="text-2xl font-black text-dark mt-0.5">{stat.value}</h3>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Quick Action Navigation Grid */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-sm space-y-4">
        <h3 className="text-lg font-bold text-dark">Management Shortcuts</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            { label: '+ Add Sport', path: '/admin/sports' },
            { label: '+ New Tournament', path: '/admin/tournaments' },
            { label: '+ Add Team', path: '/admin/teams' },
            { label: '+ Add Player', path: '/admin/players' },
            { label: '+ Create Fixture', path: '/admin/fixtures' },
            { label: '⚡ Enter Scores', path: '/admin/scores' },
          ].map((btn, i) => (
            <Link
              key={i}
              to={btn.path}
              className="p-3.5 rounded-xl bg-slate-50 hover:bg-primary hover:text-white text-primary text-xs font-bold text-center border border-gray-100 transition-all shadow-sm"
            >
              {btn.label}
            </Link>
          ))}
        </div>
      </div>

      {/* Recent Tournaments & Results (2 Columns) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Recent Tournaments */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-sm space-y-4">
          <div className="flex justify-between items-center pb-3 border-b border-gray-100">
            <h3 className="text-lg font-bold text-dark">Recent Tournaments</h3>
            <Link to="/admin/tournaments" className="text-xs font-bold text-primary hover:underline">Manage All</Link>
          </div>

          <div className="space-y-3">
            {stats?.recentTournaments?.length === 0 ? (
              <p className="text-xs text-gray-400 py-4 text-center">No tournaments created yet.</p>
            ) : (
              stats?.recentTournaments?.map((t) => (
                <div
                  key={t._id}
                  onClick={() => navigate(`/admin/tournaments/manage/${t._id}`)}
                  className="p-4 rounded-2xl bg-gray-50 hover:bg-blue-50/50 border border-gray-100 hover:border-primary/30 transition-all cursor-pointer flex justify-between items-center gap-4"
                >
                  <div className="space-y-0.5">
                    <span className="text-[10px] font-bold text-accent uppercase">{t.sport?.name}</span>
                    <h4 className="font-bold text-sm text-dark">{t.name}</h4>
                    <p className="text-xs text-gray-500">{t.venue}</p>
                  </div>
                  <Badge status={t.status} />
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Results */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-sm space-y-4">
          <div className="flex justify-between items-center pb-3 border-b border-gray-100">
            <h3 className="text-lg font-bold text-dark">Latest Results</h3>
            <Link to="/admin/results" className="text-xs font-bold text-primary hover:underline">View All</Link>
          </div>

          <div className="space-y-3">
            {stats?.recentResults?.length === 0 ? (
              <p className="text-xs text-gray-400 py-4 text-center">No match results recorded yet.</p>
            ) : (
              stats?.recentResults?.map((r) => (
                <div
                  key={r._id}
                  className="p-4 rounded-2xl bg-gray-50 border border-gray-100 flex justify-between items-center gap-4"
                >
                  <div className="space-y-1">
                    <h4 className="font-bold text-xs text-dark">{r.match?.teamA?.name} vs {r.match?.teamB?.name}</h4>
                    <span className="text-[10px] text-emerald-600 font-bold bg-emerald-50 px-2 py-0.5 rounded">
                      Won: {r.winner?.name || 'Draw'}
                    </span>
                  </div>
                  <div className="px-3 py-1 bg-white rounded-xl shadow-inner border border-gray-100 text-xs font-extrabold text-primary">
                    {r.score?.teamA} - {r.score?.teamB}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default AdminDashboard;
