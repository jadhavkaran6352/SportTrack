import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaRunning, FaSearch, FaTrophy, FaArrowRight } from 'react-icons/fa';
import { sportService } from '../services/sportService';
import { tournamentService } from '../services/tournamentService';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import Badge from '../components/Badge';

const Sports = () => {
  const navigate = useNavigate();
  const [sports, setSports] = useState([]);
  const [tournaments, setTournaments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchSportsAndTournaments = async () => {
      try {
        const [sportsData, tourneyData] = await Promise.all([
          sportService.getSports(),
          tournamentService.getTournaments(),
        ]);
        setSports(sportsData);
        setTournaments(tourneyData);
      } catch (err) {
        console.error('Error fetching sports:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchSportsAndTournaments();
  }, []);

  const filteredSports = sports.filter((s) =>
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getTourneyCountForSport = (sportId) => {
    return tournaments.filter((t) => (t.sport?._id || t.sport) === sportId).length;
  };

  if (loading) return <LoadingSpinner text="Fetching Sports & Categories..." />;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 to-primary text-white rounded-3xl p-8 sm:p-10 shadow-lg relative overflow-hidden">
        <div className="relative z-10 max-w-2xl space-y-3">
          <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">Dynamic Sports Directory</span>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">Sports & Disciplines</h1>
          <p className="text-sm text-slate-300">
            Browse through all active sports categories. Select a sport to explore its tournaments, participating teams, fixtures, and standings.
          </p>
        </div>
      </div>

      {/* Search Bar */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
        <div className="relative w-full sm:w-96">
          <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
          <input
            type="text"
            placeholder="Search sports (Cricket, Football, Chess...)"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition"
          />
        </div>
        <span className="text-xs font-bold text-gray-500">
          Showing {filteredSports.length} of {sports.length} Sports
        </span>
      </div>

      {/* Sports Grid */}
      {filteredSports.length === 0 ? (
        <EmptyState
          title="No Sports Found"
          message={`No sports match your search query "${searchTerm}".`}
          icon={FaRunning}
          actionText="Clear Search"
          onAction={() => setSearchTerm('')}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredSports.map((sport) => {
            const count = getTourneyCountForSport(sport._id);
            return (
              <div
                key={sport._id}
                onClick={() => navigate(`/tournaments?sport=${sport._id}`)}
                className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm hover:shadow-xl hover:border-primary/30 transition-all cursor-pointer flex flex-col justify-between group space-y-4"
              >
                <div className="flex justify-between items-start">
                  <span className="text-5xl group-hover:scale-110 transition-transform">
                    {sport.image || '🏆'}
                  </span>
                  <Badge status={sport.status} />
                </div>

                <div className="space-y-1.5 flex-1">
                  <h3 className="text-xl font-extrabold text-dark group-hover:text-primary transition-colors">
                    {sport.name}
                  </h3>
                  <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed">
                    {sport.description || 'Professional sport rules and tournament management.'}
                  </p>
                </div>

                <div className="pt-4 border-t border-gray-50 flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-primary">
                    <FaTrophy className="text-xs text-accent" />
                    <span>{count} {count === 1 ? 'Tournament' : 'Tournaments'}</span>
                  </div>
                  <span className="w-8 h-8 rounded-full bg-slate-50 group-hover:bg-primary group-hover:text-white text-gray-400 flex items-center justify-center text-xs transition-colors">
                    <FaArrowRight />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Sports;
