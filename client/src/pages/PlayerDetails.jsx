import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { FaUserFriends, FaArrowLeft, FaTrophy, FaMedal, FaEdit, FaStar } from 'react-icons/fa';
import { playerService } from '../services/playerService';
import { tournamentService } from '../services/tournamentService';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import Modal from '../components/Modal';

const PlayerDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [player, setPlayer] = useState(null);
  const [availableTeams, setAvailableTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [successMessage, setSuccessMessage] = useState('');

  // Edit Player Modal Form State
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editName, setEditName] = useState('');
  const [editJersey, setEditJersey] = useState('');
  const [editPosition, setEditPosition] = useState('');
  const [editTeamId, setEditTeamId] = useState('');
  const [editAge, setEditAge] = useState('');
  const [editMatches, setEditMatches] = useState(0);
  const [editWins, setEditWins] = useState(0);
  const [editPoints, setEditPoints] = useState(0);
  const [editPerformance, setEditPerformance] = useState('Good');
  const [formError, setFormError] = useState('');
  const [formLoading, setFormLoading] = useState(false);

  const fetchPlayer = async () => {
    try {
      const data = await playerService.getPlayerById(id);
      setPlayer(data);
      if (data.tournament?._id || data.tournament) {
        const tId = data.tournament._id || data.tournament;
        const teamsData = await tournamentService.getTournamentTeams(tId);
        setAvailableTeams(teamsData);
      }
    } catch (err) {
      console.error('Error fetching player:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlayer();
  }, [id]);

  const showSuccess = (msg) => {
    setSuccessMessage(msg);
    setTimeout(() => setSuccessMessage(''), 4000);
  };

  const openEditModal = () => {
    setEditName(player.name || '');
    setEditJersey(player.jerseyNumber !== undefined ? player.jerseyNumber : '');
    setEditPosition(player.position || '');
    setEditTeamId(player.team?._id || player.team || '');
    setEditAge(player.age || '');
    setEditMatches(player.statistics?.matchesPlayed || 0);
    setEditWins(player.statistics?.wins || 0);
    setEditPoints(player.statistics?.runs || player.statistics?.goals || player.statistics?.points || 0);
    setEditPerformance(player.statistics?.performance || 'Good');
    setFormError('');
    setIsEditModalOpen(true);
  };

  const handleSavePlayer = async (e) => {
    e.preventDefault();
    setFormLoading(true);
    setFormError('');

    try {
      await playerService.updatePlayer(player._id, {
        name: editName.trim(),
        jerseyNumber: Number(editJersey),
        position: editPosition.trim(),
        team: editTeamId,
        tournament: player.tournament?._id || player.tournament,
        age: editAge ? Number(editAge) : undefined,
        statistics: {
          matchesPlayed: Number(editMatches),
          wins: Number(editWins),
          runs: Number(editPoints),
          goals: Number(editPoints),
          points: Number(editPoints),
          performance: editPerformance,
        }
      });
      setIsEditModalOpen(false);
      showSuccess('Athlete details updated successfully!');
      fetchPlayer();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to update player');
    } finally {
      setFormLoading(false);
    }
  };

  const isAdmin = user && user.role === 'admin';

  if (loading) return <LoadingSpinner text="Loading Athlete Profile..." />;
  if (!player) {
    return (
      <EmptyState
        title="Player Not Found"
        message="The requested player profile could not be located."
        icon={FaUserFriends}
        actionText="Back to Players"
        onAction={() => navigate('/players')}
      />
    );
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

      {/* Success Notification */}
      {successMessage && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold flex items-center gap-2 animate-in fade-in">
          <span>✓</span>
          <span>{successMessage}</span>
        </div>
      )}

      {/* Profile Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-primary to-slate-900 text-white rounded-3xl p-8 sm:p-12 shadow-xl flex flex-col sm:flex-row items-center sm:items-start justify-between gap-8">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-8 flex-1">
          <div className="w-28 h-28 sm:w-36 sm:h-36 rounded-3xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center font-black text-4xl sm:text-6xl text-accent shadow-2xl flex-shrink-0">
            #{player.jerseyNumber}
          </div>

          <div className="space-y-4 text-center sm:text-left">
            <div>
              <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider block">
                {player.position} {player.age ? `• ${player.age} Years Old` : ''}
              </span>
              <h1 className="text-3xl sm:text-4xl font-extrabold">{player.name}</h1>
            </div>

            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 text-xs">
              <Link
                to={`/teams/${player.team?._id}`}
                className="bg-slate-800 hover:bg-slate-700 px-3.5 py-1.5 rounded-xl border border-slate-700 text-slate-200 font-bold transition flex items-center gap-1.5"
              >
                <span>{player.team?.logo || '🛡️'}</span>
                <span>Team: {player.team?.name}</span>
              </Link>

              <Link
                to={`/tournaments/${player.tournament?._id}`}
                className="bg-slate-800 hover:bg-slate-700 px-3.5 py-1.5 rounded-xl border border-slate-700 text-accent font-bold transition flex items-center gap-1.5"
              >
                <FaTrophy />
                <span>{player.tournament?.name}</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Admin Edit Button */}
        {isAdmin && (
          <button
            onClick={openEditModal}
            className="bg-accent hover:bg-orange-600 text-white text-xs font-bold px-5 py-2.5 rounded-xl shadow-lg shadow-accent/25 transition flex items-center gap-2 flex-shrink-0"
          >
            <FaEdit />
            <span>Edit Athlete</span>
          </button>
        )}
      </div>

      {/* Player Career & Tournament Statistics */}
      <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm space-y-6">
        <div className="flex justify-between items-center pb-3 border-b border-gray-100">
          <h3 className="text-xl font-bold text-dark flex items-center gap-2">
            <FaMedal className="text-accent" />
            <span>Tournament Performance Metrics</span>
          </h3>
          {isAdmin && (
            <button
              onClick={openEditModal}
              className="text-xs font-bold text-primary hover:underline flex items-center gap-1"
            >
              <FaEdit /> <span>Edit Stats</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-5 rounded-2xl bg-blue-50/60 border border-blue-100 text-center">
            <span className="text-3xl font-extrabold text-primary">{player.statistics?.matchesPlayed || 0}</span>
            <p className="text-xs font-bold text-gray-600 mt-1">Matches Played</p>
          </div>
          <div className="p-5 rounded-2xl bg-emerald-50/60 border border-emerald-100 text-center">
            <span className="text-3xl font-extrabold text-emerald-600">{player.statistics?.wins || 0}</span>
            <p className="text-xs font-bold text-gray-600 mt-1">Matches Won</p>
          </div>
          <div className="p-5 rounded-2xl bg-orange-50/60 border border-orange-100 text-center">
            <span className="text-3xl font-extrabold text-accent">
              {player.statistics?.runs || player.statistics?.goals || player.statistics?.points || 0}
            </span>
            <p className="text-xs font-bold text-gray-600 mt-1">Runs / Goals / Points</p>
          </div>
          <div className="p-5 rounded-2xl bg-purple-50/60 border border-purple-100 text-center">
            <span className="text-xl font-extrabold text-purple-600">{player.statistics?.performance || 'Good'}</span>
            <p className="text-xs font-bold text-gray-600 mt-1">Rating / Form</p>
          </div>
        </div>
      </div>

      {/* ADMIN EDIT PLAYER MODAL */}
      {isAdmin && (
        <Modal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} title="Edit Athlete Information">
          <form onSubmit={handleSavePlayer} className="space-y-4">
            {formError && <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-600 text-xs font-bold rounded-xl">{formError}</div>}
            
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Athlete Full Name *</label>
              <input
                type="text"
                required
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Jersey Number *</label>
                <input
                  type="number"
                  min="0"
                  max="999"
                  required
                  value={editJersey}
                  onChange={(e) => setEditJersey(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Playing Position *</label>
                <input
                  type="text"
                  required
                  value={editPosition}
                  onChange={(e) => setEditPosition(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Team Assignment *</label>
                <select
                  required
                  value={editTeamId}
                  onChange={(e) => setEditTeamId(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-bold text-gray-700 bg-white"
                >
                  {availableTeams.map((t) => (
                    <option key={t._id} value={t._id}>{t.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Age (optional)</label>
                <input
                  type="number"
                  min="5"
                  max="100"
                  placeholder="e.g. 22"
                  value={editAge}
                  onChange={(e) => setEditAge(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 border-t border-gray-100 pt-3">
              <div>
                <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1">Matches</label>
                <input
                  type="number"
                  min="0"
                  value={editMatches}
                  onChange={(e) => setEditMatches(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-xl border border-gray-200 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1">Wins</label>
                <input
                  type="number"
                  min="0"
                  value={editWins}
                  onChange={(e) => setEditWins(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-xl border border-gray-200 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1">Runs/Goals/Pts</label>
                <input
                  type="number"
                  min="0"
                  value={editPoints}
                  onChange={(e) => setEditPoints(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-xl border border-gray-200 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Rating / Form Tag</label>
              <input
                type="text"
                placeholder="e.g. Outstanding, High Flyer, Consistent"
                value={editPerformance}
                onChange={(e) => setEditPerformance(e.target.value)}
                className="w-full px-4 py-2 rounded-xl border border-gray-200 text-xs"
              />
            </div>

            <div className="pt-4 border-t border-gray-100 flex justify-end gap-3">
              <button type="button" onClick={() => setIsEditModalOpen(false)} className="px-5 py-2.5 rounded-xl border border-gray-200 text-xs font-bold text-gray-600">Cancel</button>
              <button type="submit" disabled={formLoading} className="px-6 py-2.5 rounded-xl bg-primary text-white text-xs font-bold shadow-md">Save Changes</button>
            </div>
          </form>
        </Modal>
      )}

    </div>
  );
};

export default PlayerDetails;
