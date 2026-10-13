import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaStopwatch, FaSearch, FaEdit, FaCheckCircle, FaTrophy, FaPlay } from 'react-icons/fa';
import { matchService } from '../../services/matchService';
import { tournamentService } from '../../services/tournamentService';
import Modal from '../../components/Modal';
import LoadingSpinner from '../../components/LoadingSpinner';
import Badge from '../../components/Badge';

const AdminScores = () => {
  const navigate = useNavigate();
  const [matches, setMatches] = useState([]);
  const [tournaments, setTournaments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [tourneyFilter, setTourneyFilter] = useState('all');

  // Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedMatch, setSelectedMatch] = useState(null);
  const [scoreA, setScoreA] = useState(0);
  const [scoreB, setScoreB] = useState(0);
  const [status, setStatus] = useState('Completed');
  const [winner, setWinner] = useState('');
  const [formError, setFormError] = useState('');
  const [formLoading, setFormLoading] = useState(false);

  const fetchMatches = async () => {
    try {
      const [mData, tData] = await Promise.all([
        matchService.getMatches(),
        tournamentService.getTournaments(),
      ]);
      setMatches(mData);
      setTournaments(tData);
    } catch (err) {
      console.error('Error fetching matches:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMatches();
  }, []);

  const openScoreModal = (match) => {
    setSelectedMatch(match);
    setScoreA(match.score?.teamA || 0);
    setScoreB(match.score?.teamB || 0);
    setStatus(match.status || 'Completed');
    setWinner(match.winner?._id || '');
    setFormError('');
    setIsModalOpen(true);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setFormLoading(true);
    setFormError('');

    try {
      await matchService.updateScore(selectedMatch._id, {
        teamA: Number(scoreA),
        teamB: Number(scoreB),
        status,
        winner: winner || null,
      });
      setIsModalOpen(false);
      fetchMatches();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to update score');
    } finally {
      setFormLoading(false);
    }
  };

  const filteredMatches = matches.filter((m) => {
    const matchesSearch = m.teamA?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          m.teamB?.name?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesTourney = tourneyFilter === 'all' || (m.tournament?._id || m.tournament) === tourneyFilter;
    return matchesSearch && matchesTourney;
  });

  if (loading) return <LoadingSpinner text="Loading Live Scores Hub..." />;

  return (
    <div className="space-y-8">
      
      {/* Header */}
      <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
        <h2 className="text-2xl font-black text-dark flex items-center gap-2.5">
          <FaStopwatch className="text-accent" />
          <span>Live Scores & Match Scoring Center</span>
        </h2>
        <p className="text-xs text-gray-500 mt-0.5">
          Score matches with sport-specific ball-by-ball, goal, point, and set scoring systems.
        </p>
      </div>

      {/* Filter and Search */}
      <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex flex-col sm:flex-row gap-4 justify-between items-center">
        <div className="relative w-full sm:w-96">
          <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
          <input
            type="text"
            placeholder="Search teams..."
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

      {/* Matches Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredMatches.map((m) => (
          <div
            key={m._id}
            className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-all space-y-4 flex flex-col justify-between"
          >
            <div className="flex justify-between items-center text-xs font-bold pb-2 border-b border-gray-100">
              <span className="text-primary">{m.tournament?.name} • {m.matchType}</span>
              <Badge status={m.status} />
            </div>

            <div className="flex items-center justify-between py-2">
              <div className="flex items-center gap-3 flex-1">
                <span className="text-3xl">{m.teamA?.logo || '🛡️'}</span>
                <div>
                  <h4 className="font-extrabold text-sm text-dark">{m.teamA?.name}</h4>
                  <span className="text-xs font-bold text-primary">Score: {m.score?.teamA || 0}</span>
                </div>
              </div>

              <div className="px-4 py-2 bg-slate-900 text-white rounded-2xl font-black text-base shadow-inner">
                {m.score?.teamA} : {m.score?.teamB}
              </div>

              <div className="flex items-center gap-3 flex-1 justify-end">
                <div className="text-right">
                  <h4 className="font-extrabold text-sm text-dark">{m.teamB?.name}</h4>
                  <span className="text-xs font-bold text-primary">Score: {m.score?.teamB || 0}</span>
                </div>
                <span className="text-3xl">{m.teamB?.logo || '⚡'}</span>
              </div>
            </div>

            <div className="pt-3 border-t border-gray-100 flex flex-wrap justify-between items-center gap-2">
              <span className="text-xs font-bold text-emerald-600 truncate max-w-[180px]">
                {m.resultText || (m.winner ? `Winner: ${m.winner?.name}` : 'Live in Progress')}
              </span>
              
              <div className="flex items-center gap-2">
                <button
                  onClick={() => navigate(`/matches/${m._id}`)}
                  className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-3 py-2 rounded-xl transition flex items-center gap-1.5 shadow-sm"
                  title="Open Live Match Scorer"
                >
                  <FaPlay className="text-accent text-[10px]" />
                  <span>Live Scorer</span>
                </button>

                <button
                  onClick={() => openScoreModal(m)}
                  className="bg-primary hover:bg-blue-900 text-white text-xs font-bold px-3 py-2 rounded-xl shadow-md transition flex items-center gap-1.5"
                >
                  <FaEdit />
                  <span>Quick Score</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Edit Score Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Update Quick Score">
        {selectedMatch && (
          <form onSubmit={handleUpdate} className="space-y-4">
            {formError && <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-600 text-xs font-bold rounded-xl">{formError}</div>}
            
            <div className="p-4 bg-slate-50 rounded-2xl text-center">
              <span className="text-xs font-bold text-gray-500">{selectedMatch.tournament?.name} • {selectedMatch.matchType}</span>
              <div className="flex items-center justify-between font-extrabold text-base text-dark mt-1">
                <span>{selectedMatch.teamA?.name}</span>
                <span className="text-xs text-accent">VS</span>
                <span>{selectedMatch.teamB?.name}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">{selectedMatch.teamA?.name} Score</label>
                <input
                  type="number"
                  min="0"
                  required
                  value={scoreA}
                  onChange={(e) => setScoreA(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 text-xl font-black text-center"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">{selectedMatch.teamB?.name} Score</label>
                <input
                  type="number"
                  min="0"
                  required
                  value={scoreB}
                  onChange={(e) => setScoreB(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 text-xl font-black text-center"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-bold text-gray-700 bg-white"
                >
                  <option value="Completed">Completed (Finalize)</option>
                  <option value="Live">Live In Progress</option>
                  <option value="Upcoming">Upcoming</option>
                  <option value="Postponed">Postponed</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Declare Winner</label>
                <select
                  value={winner}
                  onChange={(e) => setWinner(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-bold text-gray-700 bg-white"
                >
                  <option value="">Auto Determine / Draw</option>
                  <option value={selectedMatch.teamA?._id}>{selectedMatch.teamA?.name}</option>
                  <option value={selectedMatch.teamB?._id}>{selectedMatch.teamB?.name}</option>
                </select>
              </div>
            </div>

            <div className="pt-4 border-t border-gray-100 flex justify-end gap-3">
              <button type="button" onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 rounded-xl border border-gray-200 text-xs font-bold text-gray-600">Cancel</button>
              <button type="submit" disabled={formLoading} className="px-6 py-2.5 rounded-xl bg-primary text-white text-xs font-bold shadow-md">Save & Sync Standings</button>
            </div>
          </form>
        )}
      </Modal>

    </div>
  );
};

export default AdminScores;
