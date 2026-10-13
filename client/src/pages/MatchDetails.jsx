import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { 
  FaCalendarAlt, 
  FaMapMarkerAlt, 
  FaTrophy, 
  FaArrowLeft, 
  FaUserFriends, 
  FaShieldAlt,
  FaCheckCircle,
  FaSync
} from 'react-icons/fa';
import { matchService } from '../services/matchService';
import SportScoreboard from '../components/scoreboards/SportScoreboard';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import Badge from '../components/Badge';

const MatchDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [match, setMatch] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);

  const fetchMatch = async (silent = false) => {
    try {
      if (!silent) setLoading(true);
      const data = await matchService.getMatchById(id);
      setMatch(data);
    } catch (err) {
      console.error('Error fetching match:', err);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    fetchMatch();

    // Auto-polling every 4 seconds for live real-time score updates
    const interval = setInterval(() => {
      fetchMatch(true);
    }, 4000);

    return () => clearInterval(interval);
  }, [id]);

  const handleUpdateScore = async (updatedPayload) => {
    try {
      setIsUpdating(true);
      const updated = await matchService.updateScore(id, updatedPayload);
      setMatch(prev => ({ ...prev, ...updated }));
    } catch (err) {
      console.error('Error updating score:', err);
      alert(err.response?.data?.message || 'Error updating score');
    } finally {
      setIsUpdating(false);
    }
  };

  const isAdmin = user && user.role === 'admin';

  if (loading) return <LoadingSpinner text="Loading Live Match Center..." />;
  if (!match) {
    return (
      <EmptyState
        title="Match Not Found"
        message="The match details you requested are unavailable."
        icon={FaTrophy}
        actionText="Back to Matches"
        onAction={() => navigate('/matches')}
      />
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Top Navigation & Status Bar */}
      <div className="flex justify-between items-center">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 text-xs font-bold text-gray-500 hover:text-primary transition"
        >
          <FaArrowLeft />
          <span>Go Back</span>
        </button>

        <div className="flex items-center gap-3">
          <span className="text-[11px] font-bold text-gray-400 flex items-center gap-1">
            <FaSync className="animate-spin text-emerald-500 text-[10px]" /> Live Sync Active
          </span>
          <Badge status={match.status} />
        </div>
      </div>

      {/* Match Meta Information Bar */}
      <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex flex-wrap justify-between items-center gap-3 text-xs">
        <div className="flex items-center gap-2 font-bold text-dark">
          <Link to={`/tournaments/${match.tournament?._id}`} className="text-primary hover:underline flex items-center gap-1.5">
            <FaTrophy className="text-accent" />
            <span>{match.tournament?.name}</span>
          </Link>
          <span className="text-gray-300">•</span>
          <span className="text-gray-500">{match.matchType}</span>
        </div>

        <div className="flex items-center gap-4 text-gray-500 font-medium">
          <span className="flex items-center gap-1.5">
            <FaCalendarAlt className="text-primary text-[11px]" />
            <span>{new Date(match.date).toLocaleDateString()} at {match.time}</span>
          </span>
          <span className="flex items-center gap-1.5">
            <FaMapMarkerAlt className="text-rose-500 text-[11px]" />
            <span className="truncate max-w-[180px]">{match.venue}</span>
          </span>
        </div>
      </div>

      {/* DYNAMIC SPORT-SPECIFIC SCOREBOARD */}
      <SportScoreboard
        match={match}
        isAdmin={isAdmin}
        onUpdateScore={handleUpdateScore}
      />

      {/* Match Result Banner (if completed) */}
      {match.status === 'Completed' && (
        <div className="p-5 rounded-3xl bg-emerald-50 border border-emerald-200 text-center space-y-1.5">
          <span className="text-[11px] font-extrabold uppercase tracking-widest text-emerald-600 block">
            🏆 Official Match Result
          </span>
          <h3 className="text-xl font-black text-emerald-900">
            {match.resultText || (match.winner ? `${match.winner?.name} Won the Match` : 'Match Concluded / Drawn')}
          </h3>
          <p className="text-xs text-emerald-700">Tournament standings and points table have been automatically updated.</p>
        </div>
      )}

      {/* Team Lineups & Squad Rosters */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Team A Lineup */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-sm space-y-4">
          <div className="flex items-center gap-3 pb-3 border-b border-gray-100">
            <span className="text-3xl p-2 bg-gray-50 rounded-xl">{match.teamA?.logo || '🛡️'}</span>
            <div>
              <h3 className="font-extrabold text-base text-dark">{match.teamA?.name} Squad</h3>
              <p className="text-xs text-gray-500">Coach: {match.teamA?.coach || 'Coach'}</p>
            </div>
          </div>

          <div className="divide-y divide-gray-50 max-h-72 overflow-y-auto custom-scrollbar pr-1">
            {(!match.teamA?.players || match.teamA?.players.length === 0) ? (
              <p className="text-xs text-gray-400 py-4 text-center">No players registered in roster.</p>
            ) : (
              match.teamA?.players.map((p) => (
                <div key={p._id} className="py-2.5 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-xl bg-blue-50 text-primary font-bold text-xs flex items-center justify-center">
                      #{p.jerseyNumber}
                    </span>
                    <div>
                      <h5 className="font-bold text-xs text-dark">{p.name}</h5>
                      <span className="text-[10px] text-gray-500">{p.position}</span>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">
                    Active
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Team B Lineup */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-sm space-y-4">
          <div className="flex items-center gap-3 pb-3 border-b border-gray-100">
            <span className="text-3xl p-2 bg-gray-50 rounded-xl">{match.teamB?.logo || '⚡'}</span>
            <div>
              <h3 className="font-extrabold text-base text-dark">{match.teamB?.name} Squad</h3>
              <p className="text-xs text-gray-500">Coach: {match.teamB?.coach || 'Coach'}</p>
            </div>
          </div>

          <div className="divide-y divide-gray-50 max-h-72 overflow-y-auto custom-scrollbar pr-1">
            {(!match.teamB?.players || match.teamB?.players.length === 0) ? (
              <p className="text-xs text-gray-400 py-4 text-center">No players registered in roster.</p>
            ) : (
              match.teamB?.players.map((p) => (
                <div key={p._id} className="py-2.5 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-xl bg-orange-50 text-accent font-bold text-xs flex items-center justify-center">
                      #{p.jerseyNumber}
                    </span>
                    <div>
                      <h5 className="font-bold text-xs text-dark">{p.name}</h5>
                      <span className="text-[10px] text-gray-500">{p.position}</span>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">
                    Active
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

    </div>
  );
};

export default MatchDetails;
