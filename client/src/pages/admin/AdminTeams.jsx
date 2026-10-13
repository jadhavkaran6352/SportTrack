import React, { useState, useEffect } from 'react';
import { FaUsers, FaPlus, FaEdit, FaTrash, FaSearch, FaTrophy } from 'react-icons/fa';
import { teamService } from '../../services/teamService';
import { tournamentService } from '../../services/tournamentService';
import Modal from '../../components/Modal';
import LoadingSpinner from '../../components/LoadingSpinner';

const AdminTeams = () => {
  const [teams, setTeams] = useState([]);
  const [tournaments, setTournaments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [tourneyFilter, setTourneyFilter] = useState('all');
  const [successMessage, setSuccessMessage] = useState('');

  // Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('add');
  const [editingId, setEditingId] = useState(null);

  const [name, setName] = useState('');
  const [captain, setCaptain] = useState('');
  const [coach, setCoach] = useState('');
  const [contact, setContact] = useState('');
  const [tournament, setTournament] = useState('');
  const [logo, setLogo] = useState('🛡️');
  const [formError, setFormError] = useState('');
  const [formLoading, setFormLoading] = useState(false);

  const fetchTeamsAndTourneys = async () => {
    try {
      const [teamsData, tourneysData] = await Promise.all([
        teamService.getTeams(),
        tournamentService.getTournaments(),
      ]);
      setTeams(teamsData);
      setTournaments(tourneysData);
      if (tourneysData.length > 0 && !tournament) {
        setTournament(tourneysData[0]._id);
      }
    } catch (err) {
      console.error('Error fetching teams:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeamsAndTourneys();
  }, []);

  const showSuccess = (msg) => {
    setSuccessMessage(msg);
    setTimeout(() => setSuccessMessage(''), 4000);
  };

  const openAddModal = () => {
    setModalMode('add');
    setEditingId(null);
    setName('');
    setCaptain('');
    setCoach('');
    setContact('');
    setLogo('🛡️');
    if (tournaments.length > 0) setTournament(tournaments[0]._id);
    setFormError('');
    setIsModalOpen(true);
  };

  const openEditModal = (t) => {
    setModalMode('edit');
    setEditingId(t._id);
    setName(t.name || '');
    setCaptain(t.captain || '');
    setCoach(t.coach || '');
    setContact(t.contact || '');
    setTournament(t.tournament?._id || t.tournament || '');
    setLogo(t.logo || '🛡️');
    setFormError('');
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormLoading(true);
    setFormError('');

    try {
      const payload = {
        name: name.trim(),
        captain: captain.trim(),
        coach: coach.trim(),
        contact: contact.trim(),
        tournament,
        logo,
      };

      if (modalMode === 'add') {
        await teamService.createTeam(payload);
        showSuccess('Team created successfully!');
      } else {
        await teamService.updateTeam(editingId, payload);
        showSuccess('Team updated successfully!');
      }
      setIsModalOpen(false);
      fetchTeamsAndTourneys();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to save team');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (id, teamName) => {
    if (window.confirm(`Are you sure you want to delete "${teamName}"?`)) {
      try {
        await teamService.deleteTeam(id);
        showSuccess('Team deleted successfully!');
        fetchTeamsAndTourneys();
      } catch (err) {
        alert(err.response?.data?.message || 'Error deleting team');
      }
    }
  };

  const filteredTeams = teams.filter((t) => {
    const matchesSearch = t.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          t.captain?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesTourney = tourneyFilter === 'all' || (t.tournament?._id || t.tournament) === tourneyFilter;
    return matchesSearch && matchesTourney;
  });

  const logoOptions = ['🛡️', '⚡', '🏆', '🦅', '👑', '🦁', '⚔️', '🐂', '🔥', '🐅', '🎯', '🚀', '🏏', '⚽'];

  if (loading) return <LoadingSpinner text="Loading Teams Management..." />;

  return (
    <div className="space-y-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
        <div>
          <h2 className="text-2xl font-black text-dark flex items-center gap-2.5">
            <FaUsers className="text-accent" />
            <span>Teams Management</span>
          </h2>
          <p className="text-xs text-gray-500 mt-0.5">Manage and edit sports teams, captains, coaches, and tournament assignments</p>
        </div>

        <button
          onClick={openAddModal}
          className="bg-primary hover:bg-blue-900 text-white text-xs font-bold px-5 py-3 rounded-xl shadow-md shadow-primary/25 transition flex items-center gap-2 self-start sm:self-auto"
        >
          <FaPlus />
          <span>Add New Team</span>
        </button>
      </div>

      {/* Success Banner */}
      {successMessage && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold flex items-center gap-2 animate-in fade-in">
          <span>✓</span>
          <span>{successMessage}</span>
        </div>
      )}

      {/* Search & Filter */}
      <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex flex-col sm:flex-row gap-4 justify-between items-center">
        <div className="relative w-full sm:w-96">
          <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
          <input
            type="text"
            placeholder="Search team name or captain..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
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

      {/* Teams Table */}
      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-100 text-sm text-left">
            <thead className="bg-slate-900 text-white text-xs uppercase tracking-wider font-semibold">
              <tr>
                <th className="px-6 py-4">Team</th>
                <th className="px-6 py-4">Tournament</th>
                <th className="px-6 py-4">Captain & Coach</th>
                <th className="px-6 py-4">Contact</th>
                <th className="px-6 py-4 text-center">Players</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 font-medium">
              {filteredTeams.map((team) => (
                <tr key={team._id} className="hover:bg-slate-50/80 transition">
                  <td className="px-6 py-4 flex items-center gap-3">
                    <span className="text-3xl p-2 bg-gray-50 rounded-xl border border-gray-100 shadow-sm">{team.logo || '🛡️'}</span>
                    <span className="font-extrabold text-dark text-base">{team.name}</span>
                  </td>
                  <td className="px-6 py-4 text-xs font-bold text-primary">
                    {team.tournament?.name || 'Unassigned'}
                  </td>
                  <td className="px-6 py-4 text-xs text-gray-600">
                    <p><strong>Capt:</strong> {team.captain}</p>
                    <p><strong>Coach:</strong> {team.coach}</p>
                  </td>
                  <td className="px-6 py-4 text-xs text-gray-500">{team.contact}</td>
                  <td className="px-6 py-4 text-center font-bold text-accent">
                    {team.players?.length || 0}
                  </td>
                  <td className="px-6 py-4 text-right space-x-2">
                    <button
                      onClick={() => openEditModal(team)}
                      className="p-2 rounded-lg bg-blue-50 text-primary hover:bg-primary hover:text-white transition"
                      title="Edit Team Details"
                    >
                      <FaEdit />
                    </button>
                    <button
                      onClick={() => handleDelete(team._id, team.name)}
                      className="p-2 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white transition"
                      title="Delete Team"
                    >
                      <FaTrash />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Team Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={modalMode === 'add' ? 'Add New Team' : 'Edit Team Details'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-600 text-xs font-bold rounded-xl">{formError}</div>}
          
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Team Name *</label>
            <input
              type="text"
              required
              placeholder="e.g. Kolhapur Warriors"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Tournament Assignment *</label>
            <select
              required
              value={tournament}
              onChange={(e) => setTournament(e.target.value)}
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
                placeholder="Captain name"
                value={captain}
                onChange={(e) => setCaptain(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Coach *</label>
              <input
                type="text"
                required
                placeholder="Coach name"
                value={coach}
                onChange={(e) => setCoach(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Contact Email / Phone *</label>
            <input
              type="text"
              required
              placeholder="team@example.com"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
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
                  onClick={() => setLogo(e)}
                  className={`text-2xl p-2 rounded-xl border transition ${logo === e ? 'bg-primary/10 border-primary scale-110' : 'bg-gray-50'}`}
                >
                  {e}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-gray-100 flex justify-end gap-3">
            <button type="button" onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 rounded-xl border border-gray-200 text-xs font-bold text-gray-600">Cancel</button>
            <button type="submit" disabled={formLoading} className="px-6 py-2.5 rounded-xl bg-primary text-white text-xs font-bold shadow-md">
              {modalMode === 'add' ? 'Create Team' : 'Save Changes'}
            </button>
          </div>
        </form>
      </Modal>

    </div>
  );
};

export default AdminTeams;
