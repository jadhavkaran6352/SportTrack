import React, { useState, useEffect } from 'react';
import { FaCalendarAlt, FaPlus, FaTrash, FaSearch, FaTrophy } from 'react-icons/fa';
import { matchService } from '../../services/matchService';
import { tournamentService } from '../../services/tournamentService';
import Modal from '../../components/Modal';
import LoadingSpinner from '../../components/LoadingSpinner';
import Badge from '../../components/Badge';

const AdminFixtures = () => {
  const [matches, setMatches] = useState([]);
  const [tournaments, setTournaments] = useState([]);
  const [availableTeams, setAvailableTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [tourneyFilter, setTourneyFilter] = useState('all');

  // Modal Form
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [tournament, setTournament] = useState('');
  const [teamA, setTeamA] = useState('');
  const [teamB, setTeamB] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('10:00 AM');
  const [venue, setVenue] = useState('');
  const [matchType, setMatchType] = useState('League Match');
  const [formError, setFormError] = useState('');
  const [formLoading, setFormLoading] = useState(false);

  const fetchAll = async () => {
    try {
      const [mData, tData] = await Promise.all([
        matchService.getMatches(),
        tournamentService.getTournaments(),
      ]);
      setMatches(mData);
      setTournaments(tData);
      if (tData.length > 0 && !tournament) {
        setTournament(tData[0]._id);
      }
    } catch (err) {
      console.error('Error fetching fixtures:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  // When selected tournament changes, load teams and default venue
  useEffect(() => {
    if (!tournament) return;
    const fetchTeams = async () => {
      try {
        const teamsData = await tournamentService.getTournamentTeams(tournament);
        setAvailableTeams(teamsData);
        if (teamsData.length >= 2) {
          setTeamA(teamsData[0]._id);
          setTeamB(teamsData[1]._id);
        } else {
          setTeamA('');
          setTeamB('');
        }
        const currentT = tournaments.find(t => t._id === tournament);
        if (currentT) setVenue(currentT.venue || '');
      } catch (err) {
        console.error('Error fetching teams:', err);
      }
    };
    fetchTeams();
  }, [tournament, tournaments]);

  const openAddModal = () => {
    setDate(new Date().toISOString().split('T')[0]);
    setTime('10:00 AM');
    setMatchType('League Match');
    setFormError('');
    if (tournaments.length > 0) setTournament(tournaments[0]._id);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormLoading(true);
    setFormError('');

    if (teamA === teamB) {
      setFormError('Team A and Team B cannot be the same');
      setFormLoading(false);
      return;
    }

    try {
      await matchService.createMatch({
        tournament,
        teamA,
        teamB,
        date,
        time,
        venue,
        matchType,
      });
      setIsModalOpen(false);
      fetchAll();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to create fixture');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this fixture?')) {
      try {
        await matchService.deleteMatch(id);
        fetchAll();
      } catch (err) {
        alert(err.response?.data?.message || 'Error deleting fixture');
      }
    }
  };

  const filteredMatches = matches.filter((m) => {
    const matchesSearch = m.teamA?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          m.teamB?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          m.venue?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesTourney = tourneyFilter === 'all' || (m.tournament?._id || m.tournament) === tourneyFilter;
    return matchesSearch && matchesTourney;
  });

  if (loading) return <LoadingSpinner text="Loading Match Fixtures..." />;

  return (
    <div className="space-y-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
        <div>
          <h2 className="text-2xl font-black text-dark flex items-center gap-2.5">
            <FaCalendarAlt className="text-accent" />
            <span>Fixtures & Schedule Management</span>
          </h2>
          <p className="text-xs text-gray-500 mt-0.5">Schedule upcoming matches between tournament teams with venue and time slots</p>
        </div>

        <button
          onClick={openAddModal}
          className="bg-primary hover:bg-blue-900 text-white text-xs font-bold px-5 py-3 rounded-xl shadow-md shadow-primary/25 transition flex items-center gap-2 self-start sm:self-auto"
        >
          <FaPlus />
          <span>Create New Fixture</span>
        </button>
      </div>

      {/* Filter and Search */}
      <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex flex-col sm:flex-row gap-4 justify-between items-center">
        <div className="relative w-full sm:w-96">
          <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
          <input
            type="text"
            placeholder="Search teams or venue..."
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

      {/* Fixtures Table */}
      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-100 text-sm text-left">
            <thead className="bg-slate-900 text-white text-xs uppercase tracking-wider font-semibold">
              <tr>
                <th className="px-6 py-4">Match Stage</th>
                <th className="px-6 py-4">Tournament</th>
                <th className="px-6 py-4">Matchup (Team A vs Team B)</th>
                <th className="px-6 py-4">Date & Time</th>
                <th className="px-6 py-4">Venue</th>
                <th className="px-6 py-4 text-center">Status</th>
                <th className="px-6 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 font-medium">
              {filteredMatches.map((m) => (
                <tr key={m._id} className="hover:bg-slate-50/80 transition">
                  <td className="px-6 py-4 font-bold text-dark">{m.matchType}</td>
                  <td className="px-6 py-4 text-xs font-bold text-primary">{m.tournament?.name}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 font-extrabold text-sm text-dark">
                      <span>{m.teamA?.name}</span>
                      <span className="text-xs text-accent bg-accent/10 px-2 py-0.5 rounded">VS</span>
                      <span>{m.teamB?.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-xs text-gray-600">
                    <p className="font-bold text-dark">{new Date(m.date).toLocaleDateString()}</p>
                    <p className="text-gray-400">{m.time}</p>
                  </td>
                  <td className="px-6 py-4 text-xs text-gray-500 max-w-xs truncate">{m.venue}</td>
                  <td className="px-6 py-4 text-center">
                    <Badge status={m.status} />
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => handleDelete(m._id)}
                      className="p-2 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white transition"
                      title="Delete Fixture"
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

      {/* Create Fixture Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Schedule New Match Fixture">
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-600 text-xs font-bold rounded-xl">{formError}</div>}

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Select Tournament *</label>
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
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Team A (Home) *</label>
              <select
                required
                value={teamA}
                onChange={(e) => setTeamA(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-bold text-gray-700 bg-white"
              >
                {availableTeams.map((t) => (
                  <option key={t._id} value={t._id}>{t.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Team B (Away) *</label>
              <select
                required
                value={teamB}
                onChange={(e) => setTeamB(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-bold text-gray-700 bg-white"
              >
                {availableTeams.map((t) => (
                  <option key={t._id} value={t._id}>{t.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Date *</label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Time Slot *</label>
              <input
                type="text"
                required
                placeholder="10:00 AM"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Venue *</label>
              <input
                type="text"
                required
                placeholder="Venue location"
                value={venue}
                onChange={(e) => setVenue(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Match Stage *</label>
              <input
                type="text"
                required
                placeholder="e.g. League Match 1, Final"
                value={matchType}
                onChange={(e) => setMatchType(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-gray-100 flex justify-end gap-3">
            <button type="button" onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 rounded-xl border border-gray-200 text-xs font-bold text-gray-600">Cancel</button>
            <button type="submit" disabled={formLoading || availableTeams.length < 2} className="px-6 py-2.5 rounded-xl bg-primary text-white text-xs font-bold shadow-md disabled:opacity-50">Create Fixture</button>
          </div>
        </form>
      </Modal>

    </div>
  );
};

export default AdminFixtures;