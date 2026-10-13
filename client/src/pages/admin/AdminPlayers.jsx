import React, { useState, useEffect } from 'react';
import { FaUserFriends, FaPlus, FaEdit, FaTrash, FaSearch, FaTrophy } from 'react-icons/fa';
import { playerService } from '../../services/playerService';
import { tournamentService } from '../../services/tournamentService';
import { teamService } from '../../services/teamService';
import Modal from '../../components/Modal';
import LoadingSpinner from '../../components/LoadingSpinner';

const AdminPlayers = () => {
  const [players, setPlayers] = useState([]);
  const [tournaments, setTournaments] = useState([]);
  const [availableTeams, setAvailableTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [tourneyFilter, setTourneyFilter] = useState('all');
  const [successMessage, setSuccessMessage] = useState('');

  // Modal Form
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('add');
  const [editingId, setEditingId] = useState(null);

  const [name, setName] = useState('');
  const [jerseyNumber, setJerseyNumber] = useState('');
  const [position, setPosition] = useState('');
  const [tournament, setTournament] = useState('');
  const [team, setTeam] = useState('');
  const [age, setAge] = useState('');
  const [matchesPlayed, setMatchesPlayed] = useState(0);
  const [wins, setWins] = useState(0);
  const [points, setPoints] = useState(0);

  const [formError, setFormError] = useState('');
  const [formLoading, setFormLoading] = useState(false);

  const fetchAll = async () => {
    try {
      const [pData, tData] = await Promise.all([
        playerService.getPlayers(),
        tournamentService.getTournaments(),
      ]);
      setPlayers(pData);
      setTournaments(tData);
      if (tData.length > 0 && !tournament) {
        setTournament(tData[0]._id);
      }
    } catch (err) {
      console.error('Error fetching players data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  // When selected tournament in form changes, fetch its teams
  useEffect(() => {
    if (!tournament) return;
    const fetchTeamsForTourney = async () => {
      try {
        const teamsData = await tournamentService.getTournamentTeams(tournament);
        setAvailableTeams(teamsData);
        if (teamsData.length > 0) {
          // If current team is not in this tournament, select first team
          if (!team || !teamsData.some(t => t._id === team)) {
            setTeam(teamsData[0]._id);
          }
        } else {
          setTeam('');
        }
      } catch (err) {
        console.error('Error fetching teams for tournament:', err);
      }
    };
    fetchTeamsForTourney();
  }, [tournament]);

  const showSuccess = (msg) => {
    setSuccessMessage(msg);
    setTimeout(() => setSuccessMessage(''), 4000);
  };

  const openAddModal = () => {
    setModalMode('add');
    setEditingId(null);
    setName('');
    setJerseyNumber('');
    setPosition('');
    setAge('');
    setMatchesPlayed(0);
    setWins(0);
    setPoints(0);
    setFormError('');
    if (tournaments.length > 0) setTournament(tournaments[0]._id);
    setIsModalOpen(true);
  };

  const openEditModal = (p) => {
    setModalMode('edit');
    setEditingId(p._id);
    setName(p.name || '');
    setJerseyNumber(p.jerseyNumber !== undefined ? p.jerseyNumber : '');
    setPosition(p.position || '');
    setTournament(p.tournament?._id || p.tournament || '');
    setTeam(p.team?._id || p.team || '');
    setAge(p.age || '');
    setMatchesPlayed(p.statistics?.matchesPlayed || 0);
    setWins(p.statistics?.wins || 0);
    setPoints(p.statistics?.runs || p.statistics?.goals || p.statistics?.points || 0);
    setFormError('');
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormLoading(true);
    setFormError('');

    if (!team) {
      setFormError('Please select a team in the tournament first');
      setFormLoading(false);
      return;
    }

    try {
      const payload = {
        name: name.trim(),
        jerseyNumber: Number(jerseyNumber),
        position: position.trim(),
        tournament,
        team,
        age: age ? Number(age) : undefined,
        statistics: {
          matchesPlayed: Number(matchesPlayed),
          wins: Number(wins),
          runs: Number(points),
          goals: Number(points),
          points: Number(points),
        }
      };

      if (modalMode === 'add') {
        await playerService.createPlayer(payload);
        showSuccess('Athlete created successfully!');
      } else {
        await playerService.updatePlayer(editingId, payload);
        showSuccess('Athlete updated successfully!');
      }
      setIsModalOpen(false);
      fetchAll();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to save athlete');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (id, playerName) => {
    if (window.confirm(`Are you sure you want to remove player "${playerName}"?`)) {
      try {
        await playerService.deletePlayer(id);
        showSuccess('Athlete removed successfully!');
        fetchAll();
      } catch (err) {
        alert(err.response?.data?.message || 'Error deleting player');
      }
    }
  };

  const filteredPlayers = players.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          p.position?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          p.team?.name?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesTourney = tourneyFilter === 'all' || (p.tournament?._id || p.tournament) === tourneyFilter;
    return matchesSearch && matchesTourney;
  });

  if (loading) return <LoadingSpinner text="Loading Players Roster..." />;

  return (
    <div className="space-y-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
        <div>
          <h2 className="text-2xl font-black text-dark flex items-center gap-2.5">
            <FaUserFriends className="text-accent" />
            <span>Players Roster Management</span>
          </h2>
          <p className="text-xs text-gray-500 mt-0.5">Manage and edit tournament athletes, jersey numbers, positions, and performance statistics</p>
        </div>

        <button
          onClick={openAddModal}
          className="bg-primary hover:bg-blue-900 text-white text-xs font-bold px-5 py-3 rounded-xl shadow-md shadow-primary/25 transition flex items-center gap-2 self-start sm:self-auto"
        >
          <FaPlus />
          <span>Add Athlete</span>
        </button>
      </div>

      {/* Success Banner */}
      {successMessage && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold flex items-center gap-2 animate-in fade-in">
          <span>✓</span>
          <span>{successMessage}</span>
        </div>
      )}

      {/* Filter and Search */}
      <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex flex-col sm:flex-row gap-4 justify-between items-center">
        <div className="relative w-full sm:w-96">
          <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
          <input
            type="text"
            placeholder="Search player name, position, or team..."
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

      {/* Players Table */}
      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-100 text-sm text-left">
            <thead className="bg-slate-900 text-white text-xs uppercase tracking-wider font-semibold">
              <tr>
                <th className="px-6 py-4">Jersey #</th>
                <th className="px-6 py-4">Athlete Name</th>
                <th className="px-6 py-4">Position</th>
                <th className="px-6 py-4">Team</th>
                <th className="px-6 py-4">Tournament</th>
                <th className="px-6 py-4 text-center">Matches</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 font-medium">
              {filteredPlayers.map((p) => (
                <tr key={p._id} className="hover:bg-slate-50/80 transition">
                  <td className="px-6 py-4 font-black text-primary text-base">#{p.jerseyNumber}</td>
                  <td className="px-6 py-4 font-bold text-dark">{p.name}</td>
                  <td className="px-6 py-4 text-xs text-gray-500">{p.position}</td>
                  <td className="px-6 py-4 text-xs font-bold text-dark">{p.team?.name || 'Unassigned'}</td>
                  <td className="px-6 py-4 text-xs text-accent font-semibold">{p.tournament?.name}</td>
                  <td className="px-6 py-4 text-center font-bold text-emerald-600">{p.statistics?.matchesPlayed || 0}</td>
                  <td className="px-6 py-4 text-right space-x-2">
                    <button
                      onClick={() => openEditModal(p)}
                      className="p-2 rounded-lg bg-blue-50 text-primary hover:bg-primary hover:text-white transition"
                      title="Edit Athlete Details"
                    >
                      <FaEdit />
                    </button>
                    <button
                      onClick={() => handleDelete(p._id, p.name)}
                      className="p-2 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white transition"
                      title="Remove Athlete"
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

      {/* Add / Edit Player Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={modalMode === 'add' ? 'Add Athlete to Team' : 'Edit Athlete Information'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-600 text-xs font-bold rounded-xl">{formError}</div>}
          
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Player Full Name *</label>
            <input
              type="text"
              required
              placeholder="e.g. Virat Kohli, Lionel Messi"
              value={name}
              onChange={(e) => setName(e.target.value)}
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
                placeholder="e.g. 10"
                value={jerseyNumber}
                onChange={(e) => setJerseyNumber(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Playing Position *</label>
              <input
                type="text"
                required
                placeholder="e.g. Batsman, Goalkeeper"
                value={position}
                onChange={(e) => setPosition(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Tournament *</label>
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

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Assigned Team (in this tournament) *</label>
            {availableTeams.length === 0 ? (
              <p className="text-xs text-rose-500 py-1">No teams exist in this tournament yet. Create a team first.</p>
            ) : (
              <select
                required
                value={team}
                onChange={(e) => setTeam(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-bold text-gray-700 bg-white"
              >
                {availableTeams.map((t) => (
                  <option key={t._id} value={t._id}>{t.name}</option>
                ))}
              </select>
            )}
          </div>

          <div className="grid grid-cols-3 gap-3 border-t border-gray-100 pt-3">
            <div>
              <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1">Matches</label>
              <input
                type="number"
                min="0"
                value={matchesPlayed}
                onChange={(e) => setMatchesPlayed(e.target.value)}
                className="w-full px-3 py-1.5 rounded-xl border border-gray-200 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1">Wins</label>
              <input
                type="number"
                min="0"
                value={wins}
                onChange={(e) => setWins(e.target.value)}
                className="w-full px-3 py-1.5 rounded-xl border border-gray-200 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1">Runs/Goals/Pts</label>
              <input
                type="number"
                min="0"
                value={points}
                onChange={(e) => setPoints(e.target.value)}
                className="w-full px-3 py-1.5 rounded-xl border border-gray-200 text-xs"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-gray-100 flex justify-end gap-3">
            <button type="button" onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 rounded-xl border border-gray-200 text-xs font-bold text-gray-600">Cancel</button>
            <button type="submit" disabled={formLoading || availableTeams.length === 0} className="px-6 py-2.5 rounded-xl bg-primary text-white text-xs font-bold shadow-md disabled:opacity-50">
              {modalMode === 'add' ? 'Add Athlete' : 'Save Changes'}
            </button>
          </div>
        </form>
      </Modal>

    </div>
  );
};

export default AdminPlayers;
