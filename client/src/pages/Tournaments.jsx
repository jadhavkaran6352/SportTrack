import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { FaSearch, FaTrophy, FaCalendarAlt, FaMapMarkerAlt, FaUsers, FaArrowRight, FaFilter } from 'react-icons/fa';
import { tournamentService } from '../services/tournamentService';
import { sportService } from '../services/sportService';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import Badge from '../components/Badge';

const Tournaments = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [tournaments, setTournaments] = useState([]);
  const [sports, setSports] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSport, setSelectedSport] = useState(searchParams.get('sport') || 'all');
  const [selectedStatus, setSelectedStatus] = useState('all');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [tData, sData] = await Promise.all([
          tournamentService.getTournaments(),
          sportService.getSports({ status: 'Active' }),
        ]);
        setTournaments(tData);
        setSports(sData);
      } catch (err) {
        console.error('Error fetching tournaments:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Update selected sport when URL param changes
  useEffect(() => {
    const sportParam = searchParams.get('sport');
    if (sportParam) {
      setSelectedSport(sportParam);
    }
  }, [searchParams]);

  const handleSportFilter = (sportId) => {
    setSelectedSport(sportId);
    if (sportId === 'all') {
      searchParams.delete('sport');
    } else {
      searchParams.set('sport', sportId);
    }
    setSearchParams(searchParams);
  };

  const filteredTournaments = tournaments.filter((t) => {
    const matchesSearch = t.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          t.venue?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          t.description?.toLowerCase().includes(searchTerm.toLowerCase());

    const tSportId = t.sport?._id || t.sport;
    const matchesSport = selectedSport === 'all' || tSportId === selectedSport;
    const matchesStatus = selectedStatus === 'all' || t.status === selectedStatus;

    return matchesSearch && matchesSport && matchesStatus;
  });

  if (loading) return <LoadingSpinner text="Loading Tournaments..." />;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-primary to-slate-900 text-white rounded-3xl p-8 sm:p-10 shadow-lg relative overflow-hidden">
        <div className="relative z-10 max-w-2xl space-y-3">
          <span className="text-xs font-bold text-accent uppercase tracking-wider">Tournament Directory</span>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">Active Tournaments & Leagues</h1>
          <p className="text-sm text-slate-300">
            Browse through inter-college and state championships. View fixtures, teams, real-time scoreboards, and automatically calculated points tables.
          </p>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-5">
        <div className="flex flex-col md:flex-row gap-4 justify-between items-center">
          {/* Search Box */}
          <div className="relative w-full md:w-96">
            <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
            <input
              type="text"
              placeholder="Search tournament name or venue..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition"
            />
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-3 w-full md:w-auto">
            <FaFilter className="text-gray-400 text-xs hidden sm:inline" />
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-gray-200 text-xs font-bold text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition"
            >
              <option value="all">All Statuses</option>
              <option value="Upcoming">Upcoming</option>
              <option value="Ongoing">Ongoing / Live</option>
              <option value="Completed">Completed</option>
            </select>
          </div>
        </div>

        {/* Dynamic Sport Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 custom-scrollbar">
          <button
            onClick={() => handleSportFilter('all')}
            className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
              selectedSport === 'all'
                ? 'bg-primary text-white shadow-md shadow-primary/25'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            🏆 All Sports ({tournaments.length})
          </button>
          {sports.map((sport) => {
            const count = tournaments.filter((t) => (t.sport?._id || t.sport) === sport._id).length;
            return (
              <button
                key={sport._id}
                onClick={() => handleSportFilter(sport._id)}
                className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                  selectedSport === sport._id
                    ? 'bg-primary text-white shadow-md shadow-primary/25'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                <span>{sport.image || '🏅'}</span>
                <span>{sport.name}</span>
                <span className="text-[10px] opacity-75">({count})</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tournaments Grid */}
      {filteredTournaments.length === 0 ? (
        <EmptyState
          title="No Tournaments Found"
          message="No tournaments match your current filters. Try changing your search query or sport category."
          icon={FaTrophy}
          actionText="Reset Filters"
          onAction={() => { setSearchTerm(''); setSelectedSport('all'); setSelectedStatus('all'); }}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTournaments.map((t) => (
            <div
              key={t._id}
              className="bg-white rounded-3xl border border-gray-100 shadow-sm hover:shadow-xl transition-all overflow-hidden flex flex-col justify-between group"
            >
              <div className="h-44 bg-gradient-to-tr from-slate-900 via-slate-800 to-primary relative p-6 flex flex-col justify-between">
                <div className="flex justify-between items-start">
                  <span className="bg-white/20 backdrop-blur-md text-white text-[11px] font-bold px-3 py-1 rounded-full border border-white/20">
                    {t.sport?.name || 'Sport'}
                  </span>
                  <Badge status={t.status} />
                </div>
                <div>
                  <span className="text-[10px] uppercase tracking-wider font-bold text-accent block">
                    {t.format} Format
                  </span>
                  <h3 className="text-xl font-extrabold text-white group-hover:text-accent transition-colors leading-snug">
                    {t.name}
                  </h3>
                </div>
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed">
                  {t.description}
                </p>

                <div className="space-y-2 text-xs text-gray-600 border-t border-gray-50 pt-4">
                  <div className="flex items-center gap-2">
                    <FaCalendarAlt className="text-primary text-xs flex-shrink-0" />
                    <span>{new Date(t.startDate).toLocaleDateString()} – {new Date(t.endDate).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <FaMapMarkerAlt className="text-rose-500 text-xs flex-shrink-0" />
                    <span className="truncate">{t.venue}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <FaUsers className="text-emerald-600 text-xs flex-shrink-0" />
                    <span>Max {t.maxTeams || 8} Teams</span>
                  </div>
                </div>

                <button
                  onClick={() => navigate(`/tournaments/${t._id}`)}
                  className="w-full bg-slate-50 hover:bg-primary hover:text-white text-primary font-bold text-xs py-3 rounded-xl transition-all text-center border border-gray-100 flex items-center justify-center gap-2 shadow-sm"
                >
                  <span>Open Tournament Hub</span>
                  <FaArrowRight className="text-xs" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Tournaments;
