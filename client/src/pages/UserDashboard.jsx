import React, { useContext, useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { 
  FaTrophy, 
  FaRunning, 
  FaCalendarAlt, 
  FaMedal, 
  FaTable, 
  FaStopwatch, 
  FaArrowRight,
  FaShieldAlt,
  FaFire
} from 'react-icons/fa';
import { tournamentService } from '../services/tournamentService';
import { matchService } from '../services/matchService';
import { sportService } from '../services/sportService';
import LoadingSpinner from '../components/LoadingSpinner';
import Badge from '../components/Badge';

const UserDashboard = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [tournaments, setTournaments] = useState([]);
  const [sports, setSports] = useState([]);
  const [upcomingMatches, setUpcomingMatches] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    const loadDashboardData = async () => {
      try {
        const [tData, sData, mData] = await Promise.all([
          tournamentService.getTournaments(),
          sportService.getSports({ status: 'Active' }),
          matchService.getMatches(),
        ]);
        setTournaments(tData);
        setSports(sData);
        setUpcomingMatches(mData.filter(m => m.status === 'Upcoming' || m.status === 'Live').slice(0, 4));
      } catch (err) {
        console.error('Error loading dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };
    loadDashboardData();
  }, [user, navigate]);

  if (loading) return <LoadingSpinner text="Preparing User Dashboard..." />;

  const activeTournaments = tournaments.filter(t => t.status !== 'Completed');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-primary to-slate-900 text-white rounded-3xl p-8 sm:p-10 shadow-xl relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="space-y-2">
          <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
            {user?.role === 'admin' ? 'Administrator Hub' : 'Spectator & Athlete Hub'}
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Welcome back, {user?.name}!
          </h1>
          <p className="text-sm text-slate-300">
            Track active championships, live match results, tournament standings, and athlete leaderboards.
          </p>
        </div>

        {user?.role === 'admin' && (
          <Link
            to="/admin/dashboard"
            className="bg-accent hover:bg-orange-600 text-white text-xs font-bold px-6 py-3 rounded-xl shadow-lg shadow-accent/30 transition hover:scale-105 flex items-center gap-2 flex-shrink-0"
          >
            <FaShieldAlt />
            <span>Switch to Admin Panel</span>
          </Link>
        )}
      </div>

      {/* Quick Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white border border-gray-100 shadow-sm space-y-1">
          <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Active Events</span>
          <h3 className="text-3xl font-extrabold text-primary">{activeTournaments.length}</h3>
          <p className="text-[11px] text-emerald-600 font-semibold">Live / Upcoming</p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-gray-100 shadow-sm space-y-1">
          <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Total Tournaments</span>
          <h3 className="text-3xl font-extrabold text-dark">{tournaments.length}</h3>
          <p className="text-[11px] text-gray-500 font-semibold">Across all sports</p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-gray-100 shadow-sm space-y-1">
          <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Sports Categories</span>
          <h3 className="text-3xl font-extrabold text-accent">{sports.length}</h3>
          <p className="text-[11px] text-gray-500 font-semibold">Active Disciplines</p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-gray-100 shadow-sm space-y-1">
          <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Next Fixtures</span>
          <h3 className="text-3xl font-extrabold text-emerald-600">{upcomingMatches.length}</h3>
          <p className="text-[11px] text-gray-500 font-semibold">Scheduled Soon</p>
        </div>
      </div>

      {/* Quick Access Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { title: 'Explore Sports', path: '/sports', icon: FaRunning, color: 'bg-blue-50 text-primary' },
          { title: 'All Tournaments', path: '/tournaments', icon: FaTrophy, color: 'bg-emerald-50 text-emerald-600' },
          { title: 'Points Table', path: '/points-table', icon: FaTable, color: 'bg-purple-50 text-purple-600' },
          { title: 'Final Results', path: '/results', icon: FaMedal, color: 'bg-amber-50 text-amber-600' },
        ].map((item, idx) => {
          const Icon = item.icon;
          return (
            <Link
              key={idx}
              to={item.path}
              className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all flex items-center gap-4 group"
            >
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl font-bold ${item.color} group-hover:scale-105 transition-transform`}>
                <Icon />
              </div>
              <div>
                <h4 className="font-extrabold text-sm text-dark group-hover:text-primary transition-colors">{item.title}</h4>
                <span className="text-xs text-gray-400">View details →</span>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Active Tournaments & Live Fixtures Split */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Active Tournaments */}
        <section className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-sm space-y-5">
          <div className="flex justify-between items-center pb-3 border-b border-gray-100">
            <h3 className="text-lg font-bold text-dark">Active Tournaments</h3>
            <Link to="/tournaments" className="text-xs font-bold text-primary hover:underline">View All</Link>
          </div>

          <div className="space-y-3">
            {activeTournaments.length === 0 ? (
              <p className="text-xs text-gray-400 py-6 text-center">No active tournaments currently ongoing.</p>
            ) : (
              activeTournaments.slice(0, 4).map((t) => (
                <div
                  key={t._id}
                  onClick={() => navigate(`/tournaments/${t._id}`)}
                  className="p-4 rounded-2xl bg-gray-50 hover:bg-blue-50/50 border border-gray-100 hover:border-primary/30 transition-all cursor-pointer flex justify-between items-center gap-4"
                >
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-accent uppercase">{t.sport?.name}</span>
                    <h4 className="font-bold text-sm text-dark truncate">{t.name}</h4>
                    <p className="text-[11px] text-gray-500">{t.venue}</p>
                  </div>
                  <Badge status={t.status} />
                </div>
              ))
            )}
          </div>
        </section>

        {/* Live & Upcoming Matches */}
        <section className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-sm space-y-5">
          <div className="flex justify-between items-center pb-3 border-b border-gray-100">
            <h3 className="text-lg font-bold text-dark">Upcoming Fixtures</h3>
            <Link to="/matches" className="text-xs font-bold text-primary hover:underline">View All</Link>
          </div>

          <div className="space-y-3">
            {upcomingMatches.length === 0 ? (
              <p className="text-xs text-gray-400 py-6 text-center">No fixtures scheduled.</p>
            ) : (
              upcomingMatches.map((m) => (
                <div
                  key={m._id}
                  onClick={() => navigate(`/matches/${m._id}`)}
                  className="p-4 rounded-2xl bg-gray-50 hover:bg-blue-50/50 border border-gray-100 hover:border-primary/30 transition-all cursor-pointer space-y-2"
                >
                  <div className="flex justify-between items-center text-[11px] text-gray-500 font-medium">
                    <span>{m.tournament?.name}</span>
                    <Badge status={m.status} />
                  </div>
                  <div className="flex items-center justify-between font-bold text-sm">
                    <span className="text-dark truncate flex-1">{m.teamA?.name}</span>
                    <span className="px-3 text-xs text-accent font-black">VS</span>
                    <span className="text-dark truncate flex-1 text-right">{m.teamB?.name}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

      </div>
    </div>
  );
};

export default UserDashboard;
