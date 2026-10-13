import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaStopwatch, FaSearch, FaCalendarAlt, FaMapMarkerAlt, FaFilter, FaTrophy } from 'react-icons/fa';
import { matchService } from '../services/matchService';
import { tournamentService } from '../services/tournamentService';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import Badge from '../components/Badge';

const Matches = () => {
  const navigate = useNavigate();
  const [matches, setMatches] = useState([]);
  const [tournaments, setTournaments] = useState([]);
  const [loading, setLoading] = useState(true);

  const [statusFilter, setStatusFilter] = useState('all');
  const [tourneyFilter, setTourneyFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [mData, tData] = await Promise.all([
          matchService.getMatches(),
          tournamentService.getTournaments(),
        ]);
        setMatches(mData);
        setTournaments(tData);
      } catch (err) {
        console.error('Error fetching matches:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const filteredMatches = matches.filter((m) => {
    const matchesStatus = statusFilter === 'all' || m.status === statusFilter;
    const matchesTourney = tourneyFilter === 'all' || (m.tournament?._id || m.tournament) === tourneyFilter;
    const matchesSearch = m.teamA?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          m.teamB?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          m.venue?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesStatus && matchesTourney && matchesSearch;
  });

  if (loading) return <LoadingSpinner text="Fetching Live Matches & Fixtures..." />;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-primary to-slate-900 text-white rounded-3xl p-8 sm:p-10 shadow-lg relative overflow-hidden">
        <div className="relative z-10 max-w-2xl space-y-3">
          <span className="text-xs font-bold text-accent uppercase tracking-wider">Match Center</span>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">Fixtures & Live Scoreboard</h1>
          <p className="text-sm text-slate-300">
            Follow match schedules, live updates, final scores, and detailed player performance across all tournaments.
          </p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="relative">
            <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
            <input
              type="text"
              placeholder="Search team or venue..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
            />
          </div>

          <div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-xs font-bold text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              <option value="all">All Match Statuses</option>
              <option value="Live">🔴 Live Matches</option>
              <option value="Upcoming">⏳ Upcoming Fixtures</option>
              <option value="Completed">✅ Completed Matches</option>
            </select>
          </div>

          <div>
            <select
              value={tourneyFilter}
              onChange={(e) => setTourneyFilter(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-xs font-bold text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              <option value="all">All Tournaments</option>
              {tournaments.map((t) => (
                <option key={t._id} value={t._id}>{t.name}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Matches Grid */}
      {filteredMatches.length === 0 ? (
        <EmptyState
          title="No Matches Found"
          message="No matches match the selected criteria."
          icon={FaStopwatch}
          actionText="Reset Filters"
          onAction={() => { setSearchTerm(''); setStatusFilter('all'); setTourneyFilter('all'); }}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredMatches.map((m) => (
            <div
              key={m._id}
              onClick={() => navigate(`/matches/${m._id}`)}
              className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm hover:shadow-xl hover:border-primary/30 transition-all cursor-pointer flex flex-col justify-between space-y-4 group"
            >
              <div className="flex justify-between items-center text-xs font-bold text-gray-500 pb-3 border-b border-gray-100">
                <span className="truncate max-w-[200px] text-primary">{m.tournament?.name} • {m.matchType}</span>
                <Badge status={m.status} />
              </div>

              {/* Teams Matchup Box */}
              <div className="py-3 flex items-center justify-between">
                <div className="flex flex-col items-center text-center flex-1 space-y-1.5">
                  <span className="text-3xl p-3 bg-gray-50 rounded-2xl border border-gray-100 group-hover:scale-105 transition-transform">
                    {m.teamA?.logo || '🛡️'}
                  </span>
                  <span className="font-extrabold text-sm text-dark">{m.teamA?.name}</span>
                </div>

                <div className="flex flex-col items-center px-4">
                  {m.status === 'Completed' || m.status === 'Live' ? (
                    <div className="px-4 py-1.5 rounded-2xl bg-slate-900 text-white font-black text-lg tracking-wider shadow-inner">
                      {m.score?.teamA} : {m.score?.teamB}
                    </div>
                  ) : (
                    <span className="px-3 py-1 rounded-full bg-accent/10 text-accent font-black text-xs">
                      VS
                    </span>
                  )}
                  {m.winner && (
                    <span className="text-[10px] font-bold text-emerald-600 mt-1.5 bg-emerald-50 px-2 py-0.5 rounded">
                      Won: {m.winner?.name}
                    </span>
                  )}
                </div>

                <div className="flex flex-col items-center text-center flex-1 space-y-1.5">
                  <span className="text-3xl p-3 bg-gray-50 rounded-2xl border border-gray-100 group-hover:scale-105 transition-transform">
                    {m.teamB?.logo || '⚡'}
                  </span>
                  <span className="font-extrabold text-sm text-dark">{m.teamB?.name}</span>
                </div>
              </div>

              <div className="pt-3 border-t border-gray-100 flex justify-between items-center text-xs text-gray-500">
                <div className="flex items-center gap-1.5">
                  <FaCalendarAlt className="text-primary" />
                  <span>{new Date(m.date).toLocaleDateString()} at {m.time}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <FaMapMarkerAlt className="text-rose-500" />
                  <span className="truncate max-w-[140px]">{m.venue}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Matches;
