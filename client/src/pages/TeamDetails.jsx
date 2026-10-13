import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { FaUsers, FaArrowLeft, FaEdit, FaEnvelope, FaUserTie, FaUserAstronaut } from 'react-icons/fa';
import { teamService } from '../services/teamService';
import { tournamentService } from '../services/tournamentService';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import Modal from '../components/Modal';

const TeamDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [team, setTeam] = useState(null);
  const [tournaments, setTournaments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [successMessage, setSuccessMessage] = useState('');

  // Edit Team Modal
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editName, setEditName] = useState('');
  const [editCaptain, setEditCaptain] = useState('');
  const [editCoach, setEditCoach] = useState('');
  const [editContact, setEditContact] = useState('');
  const [editTournament, setEditTournament] = useState('');
  const [editLogo, setEditLogo] = useState('🛡️');
  const [formError, setFormError] = useState('');
  const [formLoading, setFormLoading] = useState(false);

  const fetchTeamAndTourneys = async () => {
    try {
      const [teamData, tourneyData] = await Promise.all([
        teamService.getTeamById(id),
        tournamentService.getTournaments(),
      ]);
      setTeam(teamData);
      setTournaments(tourneyData);
    } catch (err) {
      console.error('Error fetching team:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeamAndTourneys();
  }, [id]);

  const showSuccess = (msg) => {
    setSuccessMessage(msg);
    setTimeout(() => setSuccessMessage(''), 4000);
  };

  const openEditModal = () => {
    setEditName(team.name || '');
    setEditCaptain(team.captain || '');
    setEditCoach(team.coach || '');
    setEditContact(team.contact || '');
    setEditTournament(team.tournament?._id || team.tournament || '');
    setEditLogo(team.logo || '🛡️');
    setFormError('');
    setIsEditModalOpen(true);
  };

  const handleSaveTeam = async (e) => {
    e.preventDefault();
    setFormLoading(true);
    setFormError('');

    try {
      await teamService.updateTeam(team._id, {
        name: editName.trim(),
        captain: editCaptain.trim(),
        coach: editCoach.trim(),
        contact: editContact.trim(),
        tournament: editTournament,
        logo: editLogo,
      });
      setIsEditModalOpen(false);
      showSuccess('Team details updated successfully!');
      fetchTeamAndTourneys();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to update team');
    } finally {
      setFormLoading(false);
    }
  };

  const logoOptions = ['🛡️', '⚡', '🏆', '🦅', '👑', '🦁', '⚔️', '🐂', '🔥', '🐅', '🎯', '🚀', '🏏', '⚽'];
  const isAdmin = user && user.role === 'admin';

  if (loading) return <LoadingSpinner text="Loading Team Roster..." />;
  if (!team) {
    return (
      <EmptyState
        title="Team Not Found"
        message="The requested team profile is not available."
        icon={FaUsers}
        actionText="Back to Teams"
        onAction={() => navigate('/teams')}
      />
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Back Link */}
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

      {/* Team Header Hero */}
      <div className="bg-gradient-to-r from-slate-900 via-primary to-slate-900 text-white rounded-3xl p-8 sm:p-12 shadow-xl flex flex-col md:flex-row items-center md:items-start justify-between gap-8">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-8 flex-1">
          <div className="text-6xl sm:text-7xl p-6 bg-white/10 backdrop-blur-md rounded-3xl border border-white/20 shadow-2xl flex-shrink-0">
            {team.logo || '🛡️'}
          </div>

          <div className="space-y-4 text-center sm:text-left">
            <div>
              <span className="text-xs font-bold text-accent uppercase tracking-wider block">
                Participating in: {team.tournament?.name}
              </span>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold">{team.name}</h1>
            </div>

            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 text-xs text-slate-300">
              <span className="flex items-center gap-1.5 bg-slate-800/80 px-3 py-1.5 rounded-xl border border-slate-700">
                <FaUserAstronaut className="text-accent" />
                <span>Captain: <strong>{team.captain}</strong></span>
              </span>
              <span className="flex items-center gap-1.5 bg-slate-800/80 px-3 py-1.5 rounded-xl border border-slate-700">
                <FaUserTie className="text-emerald-400" />
                <span>Coach: <strong>{team.coach}</strong></span>
              </span>
              <span className="flex items-center gap-1.5 bg-slate-800/80 px-3 py-1.5 rounded-xl border border-slate-700">
                <FaEnvelope className="text-blue-400" />
                <span>{team.contact}</span>
              </span>
            </div>

            {/* Team Win/Loss Stats Capsule */}
            {team.stats && (
              <div className="grid grid-cols-4 gap-3 max-w-md pt-3">
                <div className="p-3 bg-slate-800/60 rounded-2xl text-center border border-slate-700/60">
                  <span className="text-xl font-bold text-white">{team.stats.played}</span>
                  <p className="text-[10px] text-slate-400">Played</p>
                </div>
                <div className="p-3 bg-slate-800/60 rounded-2xl text-center border border-slate-700/60">
                  <span className="text-xl font-bold text-emerald-400">{team.stats.wins}</span>
                  <p className="text-[10px] text-slate-400">Won</p>
                </div>
                <div className="p-3 bg-slate-800/60 rounded-2xl text-center border border-slate-700/60">
                  <span className="text-xl font-bold text-yellow-400">{team.stats.draws}</span>
                  <p className="text-[10px] text-slate-400">Draw</p>
                </div>
                <div className="p-3 bg-slate-800/60 rounded-2xl text-center border border-slate-700/60">
                  <span className="text-xl font-bold text-accent">{team.stats.points}</span>
                  <p className="text-[10px] text-slate-400">Points</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Admin Edit Team Button */}
        {isAdmin && (
          <button
            onClick={openEditModal}
            className="bg-accent hover:bg-orange-600 text-white text-xs font-bold px-5 py-2.5 rounded-xl shadow-lg shadow-accent/25 transition flex items-center gap-2 flex-shrink-0"
          >
            <FaEdit />
            <span>Edit Team</span>
          </button>
        )}
      </div>

      {/* Players Roster */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-sm space-y-6">
        <div className="flex justify-between items-center pb-3 border-b border-gray-100">
          <h3 className="text-xl font-bold text-dark">Registered Team Lineup</h3>
          <span className="text-xs font-bold text-gray-500">{team.players?.length || 0} Players</span>
        </div>

        {team.players?.length === 0 ? (
          <EmptyState title="No Players Found" message="No players have been registered under this team." icon={FaUsers} />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {team.players?.map((p) => (
              <div
                key={p._id}
                onClick={() => navigate(`/players/${p._id}`)}
                className="p-5 rounded-2xl border border-gray-100 bg-gray-50/60 hover:bg-blue-50/50 hover:border-primary/30 transition-all cursor-pointer flex items-center gap-4 group"
              >
                <div className="w-12 h-12 rounded-2xl bg-primary text-white flex items-center justify-center font-extrabold text-sm group-hover:scale-105 transition-transform flex-shrink-0">
                  #{p.jerseyNumber}
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-bold text-sm text-dark truncate group-hover:text-primary transition-colors">{p.name}</h4>
                  <p className="text-xs text-gray-500">{p.position}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ADMIN EDIT TEAM MODAL */}
      {isAdmin && (
        <Modal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} title="Edit Team Information">
          <form onSubmit={handleSaveTeam} className="space-y-4">
            {formError && <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-600 text-xs font-bold rounded-xl">{formError}</div>}
            
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Team Name *</label>
              <input
                type="text"
                required
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Tournament Assignment *</label>
              <select
                required
                value={editTournament}
                onChange={(e) => setEditTournament(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-bold text-gray-700 bg-white"
              >
                {tournaments.map((t) => (
                  <option key={t._id} value={t._id}>{t.name} ({t.sport?.name})</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Captain *</label>
                <input
                  type="text"
                  required
                  value={editCaptain}
                  onChange={(e) => setEditCaptain(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Coach *</label>
                <input
                  type="text"
                  required
                  value={editCoach}
                  onChange={(e) => setEditCoach(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Contact Email / Phone *</label>
              <input
                type="text"
                required
                value={editContact}
                onChange={(e) => setEditContact(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Select Logo / Emoji</label>
              <div className="flex flex-wrap gap-2">
                {logoOptions.map((e) => (
                  <button
                    type="button"
                    key={e}
                    onClick={() => setEditLogo(e)}
                    className={`text-2xl p-2 rounded-xl border transition ${editLogo === e ? 'bg-primary/10 border-primary scale-110' : 'bg-gray-50'}`}
                  >
                    {e}
                  </button>
                ))}
              </div>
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

export default TeamDetails;
