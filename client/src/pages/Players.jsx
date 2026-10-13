import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaUserFriends, FaSearch, FaTrophy, FaArrowRight } from 'react-icons/fa';
import { playerService } from '../services/playerService';
import { tournamentService } from '../services/tournamentService';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

const Players = () => {
  const navigate = useNavigate();
  const [players, setPlayers] = useState([]);
  const [tournaments, setTournaments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [tourneyFilter, setTourneyFilter] = useState('all');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [playersData, tourneysData] = await Promise.all([
          playerService.getPlayers(),
          tournamentService.getTournaments(),
        ]);
        setPlayers(playersData);
        setTournaments(tourneysData);
      } catch (err) {
        console.error('Error fetching players:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const filteredPlayers = players.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          p.position?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          p.team?.name?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesTourney = tourneyFilter === 'all' || (p.tournament?._id || p.tournament) === tourneyFilter;
    return matchesSearch && matchesTourney;
  });

  if (loading) return <LoadingSpinner text="Loading Players..." />;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-primary to-slate-900 text-white rounded-3xl p-8 sm:p-10 shadow-lg relative overflow-hidden">
        <div className="relative z-10 max-w-2xl space-y-3">
          <span className="text-xs font-bold text-accent uppercase tracking-wider">Athletes Roster</span>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">Tournament Players Directory</h1>
          <p className="text-sm text-slate-300">
            View registered players across tournaments, jersey numbers, playing positions, team assignments, and individual match statistics.
          </p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex flex-col sm:flex-row gap-4 justify-between items-center">
        <div className="relative w-full sm:w-96">
          <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
          <input
            type="text"
            placeholder="Search player name, position, or team..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
          />
        </div>

        <div className="w-full sm:w-auto">
          <select
            value={tourneyFilter}
            onChange={(e) => setTourneyFilter(e.target.value)}
            className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-gray-200 text-xs font-bold text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-primary/20"
          >
            <option value="all">All Tournaments</option>
            {tournaments.map((t) => (
              <option key={t._id} value={t._id}>{t.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Players Grid */}
      {filteredPlayers.length === 0 ? (
        <EmptyState
          title="No Players Found"
          message="No players match the search criteria."
          icon={FaUserFriends}
          actionText="Reset Filters"
          onAction={() => { setSearchTerm(''); setTourneyFilter('all'); }}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredPlayers.map((p) => (
            <div
              key={p._id}
              onClick={() => navigate(`/players/${p._id}`)}
              className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm hover:shadow-xl hover:border-primary/30 transition-all cursor-pointer flex flex-col justify-between space-y-4 group"
            >
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-primary to-blue-700 text-white flex items-center justify-center font-black text-xl shadow-md shadow-primary/20 group-hover:scale-105 transition-transform flex-shrink-0">
                  #{p.jerseyNumber}
                </div>
                <div className="min-w-0">
                  <h3 className="font-extrabold text-base text-dark truncate group-hover:text-primary transition-colors">
                    {p.name}
                  </h3>
                  <span className="text-xs text-gray-500 font-medium block truncate">
                    {p.position}
                  </span>
                </div>
              </div>

              <div className="space-y-1.5 text-xs text-gray-600 bg-gray-50/70 p-3.5 rounded-2xl border border-gray-100">
                <p><strong className="text-dark">Team:</strong> {p.team?.name || 'Unassigned'}</p>
                <p><strong className="text-dark">Tournament:</strong> {p.tournament?.name || 'Tournament'}</p>
              </div>

              <div className="pt-2 flex items-center justify-between text-xs font-bold text-primary border-t border-gray-50">
                <span className="text-emerald-600 font-bold">{p.statistics?.matchesPlayed || 0} Matches Played</span>
                <span className="flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                  <span>Stats</span>
                  <FaArrowRight className="text-[10px]" />
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Players;
