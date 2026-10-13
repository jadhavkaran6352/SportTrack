import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaUsers, FaSearch, FaTrophy, FaArrowRight } from 'react-icons/fa';
import { teamService } from '../services/teamService';
import { tournamentService } from '../services/tournamentService';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

const Teams = () => {
  const navigate = useNavigate();
  const [teams, setTeams] = useState([]);
  const [tournaments, setTournaments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [tourneyFilter, setTourneyFilter] = useState('all');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [teamsData, tourneysData] = await Promise.all([
          teamService.getTeams(),
          tournamentService.getTournaments(),
        ]);
        setTeams(teamsData);
        setTournaments(tourneysData);
      } catch (err) {
        console.error('Error fetching teams:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const filteredTeams = teams.filter((t) => {
    const matchesSearch = t.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          t.captain?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          t.coach?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesTourney = tourneyFilter === 'all' || (t.tournament?._id || t.tournament) === tourneyFilter;
    return matchesSearch && matchesTourney;
  });

  if (loading) return <LoadingSpinner text="Loading Teams..." />;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-primary to-slate-900 text-white rounded-3xl p-8 sm:p-10 shadow-lg relative overflow-hidden">
        <div className="relative z-10 max-w-2xl space-y-3">
          <span className="text-xs font-bold text-accent uppercase tracking-wider">Club & College Directory</span>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">Registered Sports Teams</h1>
          <p className="text-sm text-slate-300">
            Discover participating teams, roster lineups, team captains, coaches, and their tournament achievements.
          </p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex flex-col sm:flex-row gap-4 justify-between items-center">
        <div className="relative w-full sm:w-96">
          <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
          <input
            type="text"
            placeholder="Search team name, captain, or coach..."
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

      {/* Teams Grid */}
      {filteredTeams.length === 0 ? (
        <EmptyState
          title="No Teams Found"
          message="No teams match your search filter criteria."
          icon={FaUsers}
          actionText="Reset Filters"
          onAction={() => { setSearchTerm(''); setTourneyFilter('all'); }}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTeams.map((team) => (
            <div
              key={team._id}
              onClick={() => navigate(`/teams/${team._id}`)}
              className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm hover:shadow-xl hover:border-primary/30 transition-all cursor-pointer flex flex-col justify-between space-y-4 group"
            >
              <div className="flex items-center gap-4">
                <span className="text-4xl p-3.5 bg-gray-50 rounded-2xl border border-gray-100 shadow-sm group-hover:scale-105 transition-transform flex-shrink-0">
                  {team.logo || '🛡️'}
                </span>
                <div className="min-w-0">
                  <h3 className="font-extrabold text-base text-dark truncate group-hover:text-primary transition-colors">
                    {team.name}
                  </h3>
                  <span className="text-xs text-gray-400 font-medium truncate block">
                    🏆 {team.tournament?.name || 'Tournament'}
                  </span>
                </div>
              </div>

              <div className="space-y-1.5 text-xs text-gray-600 bg-gray-50/70 p-3.5 rounded-2xl border border-gray-100">
                <p><strong className="text-dark">Captain:</strong> {team.captain}</p>
                <p><strong className="text-dark">Coach:</strong> {team.coach}</p>
                <p><strong className="text-dark">Contact:</strong> {team.contact}</p>
              </div>

              <div className="pt-2 flex items-center justify-between text-xs font-bold text-primary">
                <span>{team.players?.length || 0} Players on Roster</span>
                <span className="flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                  <span>View Details</span>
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

export default Teams;
