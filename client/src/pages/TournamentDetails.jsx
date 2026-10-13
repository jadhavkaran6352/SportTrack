import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { 
  FaTrophy, 
  FaCalendarAlt, 
  FaMapMarkerAlt, 
  FaUsers, 
  FaUserFriends, 
  FaTable, 
  FaStopwatch,
  FaArrowLeft,
  FaEdit,
  FaExchangeAlt,
  FaCheckCircle
} from 'react-icons/fa';
import { tournamentService } from '../services/tournamentService';
import { sportService } from '../services/sportService';
import LoadingSpinner from '../components/LoadingSpinner';
import Badge from '../components/Badge';
import EmptyState from '../components/EmptyState';
import Modal from '../components/Modal';

const TournamentDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  
  // 4 Consolidated Tabs
  const [activeTab, setActiveTab] = useState('overview');
  const [matchFilter, setMatchFilter] = useState('all');
  
  const [tournament, setTournament] = useState(null);
  const [sports, setSports] = useState([]);
  const [teams, setTeams] = useState([]);
  const [players, setPlayers] = useState([]);
  const [matches, setMatches] = useState([]);
  const [pointsTable, setPointsTable] = useState([]);
  const [loading, setLoading] = useState(true);
  const [successMessage, setSuccessMessage] = useState('');

  // Admin Edit Modal Form State
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editName, setEditName] = useState('');
  const [editSport, setEditSport] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editStartDate, setEditStartDate] = useState('');
  const [editEndDate, setEditEndDate] = useState('');
  const [editVenue, setEditVenue] = useState('');
  const [editFormat, setEditFormat] = useState('League');
  const [editMaxTeams, setEditMaxTeams] = useState(8);
  const [editStatus, setEditStatus] = useState('Upcoming');
  const [editImage, setEditImage] = useState('');
  const [formError, setFormError] = useState('');
  const [formLoading, setFormLoading] = useState(false);

  const statusOptions = ['Upcoming', 'Ongoing', 'Completed', 'Postponed', 'Cancelled'];

  const fetchTournamentAllData = async () => {
    try {
      const [tDoc, tTeams, tPlayers, tMatches, tPoints, sList] = await Promise.all([
        tournamentService.getTournamentById(id),
        tournamentService.getTournamentTeams(id),
        tournamentService.getTournamentPlayers(id),
        tournamentService.getTournamentMatches(id),
        tournamentService.getTournamentPointsTable(id),
        sportService.getSports({ status: 'Active' }),
      ]);

      setTournament(tDoc);
      setTeams(tTeams);
      setPlayers(tPlayers);
      setMatches(tMatches);
      setPointsTable(tPoints);
      setSports(sList);
    } catch (err) {
      console.error('Error fetching tournament details:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTournamentAllData();
  }, [id]);

  const showSuccess = (msg) => {
    setSuccessMessage(msg);
    setTimeout(() => setSuccessMessage(''), 4000);
  };

  // Open Edit Modal with Pre-filled Data
  const openEditModal = () => {
    setEditName(tournament.name || '');
    setEditSport(tournament.sport?._id || tournament.sport || '');
    setEditDescription(tournament.description || '');
    setEditStartDate(tournament.startDate ? new Date(tournament.startDate).toISOString().split('T')[0] : '');
    setEditEndDate(tournament.endDate ? new Date(tournament.endDate).toISOString().split('T')[0] : '');
    setEditVenue(tournament.venue || '');
    setEditFormat(tournament.format || 'League');
    setEditMaxTeams(tournament.maxTeams || 8);
    setEditStatus(tournament.status || 'Upcoming');
    setEditImage(tournament.image || '');
    setFormError('');
    setIsEditModalOpen(true);
  };

  // Save Edited Tournament
  const handleSaveTournament = async (e) => {
    e.preventDefault();
    setFormLoading(true);
    setFormError('');

    if (new Date(editStartDate) > new Date(editEndDate)) {
      setFormError('Start date cannot be after end date');
      setFormLoading(false);
      return;
    }

    try {
      await tournamentService.updateTournament(tournament._id, {
        name: editName.trim(),
        sport: editSport,
        description: editDescription.trim(),
        startDate: editStartDate,
        endDate: editEndDate,
        venue: editVenue.trim(),
        format: editFormat,
        maxTeams: Number(editMaxTeams),
        status: editStatus,
        image: editImage,
      });
      setIsEditModalOpen(false);
      showSuccess('Tournament updated successfully!');
      fetchTournamentAllData();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to update tournament');
    } finally {
      setFormLoading(false);
    }
  };

  // Quick Change Status
  const handleQuickStatusChange = async (newStatus) => {
    try {
      await tournamentService.updateTournament(tournament._id, { status: newStatus });
      showSuccess(`Status changed to ${newStatus}!`);
      fetchTournamentAllData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update status');
    }
  };

  if (loading) return <LoadingSpinner text="Loading Tournament..." />;
  if (!tournament) {
    return (
      <EmptyState
        title="Tournament Not Found"
        message="The requested tournament does not exist."
        icon={FaTrophy}
        actionText="Back to Tournaments"
        onAction={() => navigate('/tournaments')}
      />
    );
  }

  // Simplified 4 Tabs
  const tabs = [
    { id: 'overview', name: 'Overview', icon: FaTrophy },
    { id: 'matches', name: `Matches & Schedule (${matches.length})`, icon: FaStopwatch },
    { id: 'points', name: 'Standings (Points Table)', icon: FaTable },
    { id: 'teams', name: `Teams & Lineups (${teams.length})`, icon: FaUsers },
  ];

  const filteredMatches = matches.filter((m) => {
    if (matchFilter === 'all') return true;
    if (matchFilter === 'upcoming') return m.status === 'Upcoming';
    if (matchFilter === 'live') return m.status === 'Live';
    if (matchFilter === 'completed') return m.status === 'Completed';
    return true;
  });

  const isAdmin = user && user.role === 'admin';

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Back Link */}
      <button
        onClick={() => navigate('/tournaments')}
        className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-500 hover:text-primary transition"
      >
        <FaArrowLeft />
        <span>All Tournaments</span>
      </button>

      {/* Success Notification */}
      {successMessage && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold flex items-center gap-2 animate-in fade-in">
          <span>✓</span>
          <span>{successMessage}</span>
        </div>
      )}

      {/* Clean Tournament Hero Banner */}
      <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-800 space-y-5">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="bg-primary/30 text-blue-300 text-xs font-bold px-3 py-1 rounded-full border border-primary/40">
                {tournament.sport?.name || 'Sport'}
              </span>
              <Badge status={tournament.status} />
              <span className="bg-white/10 text-slate-300 text-xs font-bold px-3 py-1 rounded-full">
                {tournament.format} Format
              </span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-black">{tournament.name}</h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">{tournament.description}</p>
          </div>

          {/* Admin Edit Controls */}
          {isAdmin && (
            <div className="flex items-center gap-2.5 bg-slate-800 p-2.5 rounded-2xl border border-slate-700 self-stretch md:self-auto">
              <div className="flex items-center gap-1 text-xs">
                <span className="text-slate-400 font-bold text-[11px]">Status:</span>
                <select
                  value={tournament.status}
                  onChange={(e) => handleQuickStatusChange(e.target.value)}
                  className="bg-slate-900 text-white font-bold text-xs px-2.5 py-1.5 rounded-xl border border-slate-700 cursor-pointer"
                >
                  {statusOptions.map((opt) => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              </div>

              <button
                onClick={openEditModal}
                className="bg-accent hover:bg-orange-600 text-white text-xs font-bold px-3.5 py-1.5 rounded-xl transition flex items-center gap-1.5"
              >
                <FaEdit />
                <span>Edit</span>
              </button>
            </div>
          )}
        </div>

        {/* Quick Meta Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-slate-800 text-xs">
          <div className="flex items-center gap-2.5 text-slate-300">
            <FaCalendarAlt className="text-accent text-sm" />
            <span>{new Date(tournament.startDate).toLocaleDateString()} - {new Date(tournament.endDate).toLocaleDateString()}</span>
          </div>
          <div className="flex items-center gap-2.5 text-slate-300">
            <FaMapMarkerAlt className="text-rose-400 text-sm" />
            <span className="truncate">{tournament.venue}</span>
          </div>
          <div className="flex items-center gap-2.5 text-slate-300">
            <FaUsers className="text-emerald-400 text-sm" />
            <span>{teams.length} / {tournament.maxTeams} Teams</span>
          </div>
          <div className="flex items-center gap-2.5 text-slate-300">
            <FaUserFriends className="text-blue-400 text-sm" />
            <span>{players.length} Registered Players</span>
          </div>
        </div>
      </div>

      {/* 4 Clean Navigation Tabs */}
      <div className="bg-white rounded-2xl p-1.5 border border-gray-100 shadow-sm flex items-center gap-1 overflow-x-auto custom-scrollbar">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`
                px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-2
                ${isActive 
                  ? 'bg-primary text-white shadow-sm' 
                  : 'text-gray-600 hover:bg-gray-100 hover:text-dark'}
              `}
            >
              <Icon className={isActive ? 'text-accent' : 'text-gray-400'} />
              <span>{tab.name}</span>
            </button>
          );
        })}
      </div>

      {/* TAB CONTENT AREA */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-sm min-h-[350px]">
        
        {/* 1. OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <h3 className="text-lg font-bold text-dark">Tournament Details</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-gray-50/80 p-5 rounded-2xl border border-gray-100 text-xs">
              <div className="space-y-2.5">
                <div>
                  <span className="font-bold text-gray-400 uppercase text-[10px]">Sport Category</span>
                  <p className="font-extrabold text-dark text-sm mt-0.5">{tournament.sport?.name}</p>
                </div>
                <div>
                  <span className="font-bold text-gray-400 uppercase text-[10px]">Format</span>
                  <p className="font-extrabold text-dark text-sm mt-0.5">{tournament.format}</p>
                </div>
                <div>
                  <span className="font-bold text-gray-400 uppercase text-[10px]">Venue</span>
                  <p className="font-extrabold text-dark text-sm mt-0.5">{tournament.venue}</p>
                </div>
              </div>
              <div className="space-y-2.5">
                <div>
                  <span className="font-bold text-gray-400 uppercase text-[10px]">Dates</span>
                  <p className="font-extrabold text-dark text-sm mt-0.5">
                    {new Date(tournament.startDate).toLocaleDateString()} to {new Date(tournament.endDate).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <span className="font-bold text-gray-400 uppercase text-[10px]">Current Status</span>
                  <div className="mt-1"><Badge status={tournament.status} /></div>
                </div>
                <div>
                  <span className="font-bold text-gray-400 uppercase text-[10px]">Capacity</span>
                  <p className="font-extrabold text-dark text-sm mt-0.5">{teams.length} of {tournament.maxTeams} Teams Participating</p>
                </div>
              </div>
            </div>

            {/* Quick Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="p-4 rounded-2xl bg-blue-50/60 border border-blue-100 text-center">
                <span className="text-2xl font-black text-primary">{teams.length}</span>
                <p className="text-xs text-gray-500 font-medium mt-0.5">Teams</p>
              </div>
              <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-100 text-center">
                <span className="text-2xl font-black text-emerald-600">{players.length}</span>
                <p className="text-xs text-gray-500 font-medium mt-0.5">Athletes</p>
              </div>
              <div className="p-4 rounded-2xl bg-amber-50/60 border border-amber-100 text-center">
                <span className="text-2xl font-black text-accent">{matches.length}</span>
                <p className="text-xs text-gray-500 font-medium mt-0.5">Total Matches</p>
              </div>
              <div className="p-4 rounded-2xl bg-purple-50/60 border border-purple-100 text-center">
                <span className="text-2xl font-black text-purple-600">
                  {matches.filter(m => m.status === 'Completed').length}
                </span>
                <p className="text-xs text-gray-500 font-medium mt-0.5">Completed</p>
              </div>
            </div>
          </div>
        )}

        {/* 2. MATCHES & SCHEDULE */}
        {activeTab === 'matches' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3">
              <h3 className="text-lg font-bold text-dark">Matches & Schedule</h3>

              {/* Simple filter tabs */}
              <div className="flex gap-1.5 bg-gray-100 p-1 rounded-xl text-xs font-bold self-start sm:self-auto">
                <button
                  onClick={() => setMatchFilter('all')}
                  className={`px-3 py-1 rounded-lg transition ${matchFilter === 'all' ? 'bg-white text-primary shadow-sm' : 'text-gray-500'}`}
                >
                  All ({matches.length})
                </button>
                <button
                  onClick={() => setMatchFilter('live')}
                  className={`px-3 py-1 rounded-lg transition ${matchFilter === 'live' ? 'bg-white text-emerald-600 shadow-sm' : 'text-gray-500'}`}
                >
                  Live ({matches.filter(m => m.status === 'Live').length})
                </button>
                <button
                  onClick={() => setMatchFilter('upcoming')}
                  className={`px-3 py-1 rounded-lg transition ${matchFilter === 'upcoming' ? 'bg-white text-primary shadow-sm' : 'text-gray-500'}`}
                >
                  Upcoming ({matches.filter(m => m.status === 'Upcoming').length})
                </button>
                <button
                  onClick={() => setMatchFilter('completed')}
                  className={`px-3 py-1 rounded-lg transition ${matchFilter === 'completed' ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-500'}`}
                >
                  Completed ({matches.filter(m => m.status === 'Completed').length})
                </button>
              </div>
            </div>

            {filteredMatches.length === 0 ? (
              <EmptyState title="No Matches Found" message="No matches found for this filter." icon={FaStopwatch} />
            ) : (
              <div className="space-y-3">
                {filteredMatches.map((m) => (
                  <div
                    key={m._id}
                    onClick={() => navigate(`/matches/${m._id}`)}
                    className="p-4 sm:p-5 rounded-2xl border border-gray-100 bg-gray-50/60 hover:bg-blue-50/40 hover:border-primary/20 transition-all cursor-pointer flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3"
                  >
                    <div className="flex items-center gap-2 text-xs font-bold">
                      <Badge status={m.status} />
                      <span className="text-gray-500">{m.matchType}</span>
                    </div>

                    <div className="flex items-center gap-4 text-sm font-extrabold text-dark">
                      <span>{m.teamA?.name}</span>
                      <span className="px-3 py-1 bg-white rounded-xl shadow-sm border border-gray-200 text-primary">
                        {m.score?.teamA} - {m.score?.teamB}
                      </span>
                      <span>{m.teamB?.name}</span>
                    </div>

                    <div className="flex items-center gap-3 text-xs text-gray-500">
                      <span>📅 {new Date(m.date).toLocaleDateString()}</span>
                      <span className="text-primary font-bold">View Scoreboard →</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 3. POINTS TABLE (STANDINGS) */}
        {activeTab === 'points' && (
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-dark">Tournament Standings</h3>

            {pointsTable.length === 0 ? (
              <EmptyState title="Points Table Empty" message="Standings will appear once matches are completed." icon={FaTable} />
            ) : (
              <div className="overflow-x-auto rounded-2xl border border-gray-100 shadow-sm">
                <table className="min-w-full divide-y divide-gray-200 text-sm text-left">
                  <thead className="bg-slate-900 text-white text-xs uppercase font-semibold">
                    <tr>
                      <th className="px-4 py-3 text-center">Pos</th>
                      <th className="px-4 py-3">Team</th>
                      <th className="px-4 py-3 text-center">Played</th>
                      <th className="px-4 py-3 text-center">Won</th>
                      <th className="px-4 py-3 text-center">Draw</th>
                      <th className="px-4 py-3 text-center">Lost</th>
                      <th className="px-4 py-3 text-center">Diff</th>
                      <th className="px-4 py-3 text-center font-extrabold text-accent">Points</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-100 font-medium">
                    {pointsTable.map((row) => (
                      <tr key={row.team?._id} className="hover:bg-slate-50 transition">
                        <td className="px-4 py-3 text-center font-bold">{row.position}</td>
                        <td className="px-4 py-3 font-bold text-dark flex items-center gap-2">
                          <span>{row.team?.logo || '🛡️'}</span>
                          <span>{row.team?.name}</span>
                        </td>
                        <td className="px-4 py-3 text-center text-gray-600">{row.played}</td>
                        <td className="px-4 py-3 text-center text-emerald-600 font-bold">{row.won}</td>
                        <td className="px-4 py-3 text-center text-yellow-600">{row.draw}</td>
                        <td className="px-4 py-3 text-center text-rose-600">{row.lost}</td>
                        <td className="px-4 py-3 text-center">{row.diff > 0 ? `+${row.diff}` : row.diff}</td>
                        <td className="px-4 py-3 text-center font-extrabold text-primary bg-blue-50/50">{row.points}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* 4. TEAMS & PLAYERS */}
        {activeTab === 'teams' && (
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-dark">Participating Teams ({teams.length})</h3>

            {teams.length === 0 ? (
              <EmptyState title="No Teams Registered" message="No teams have been assigned to this tournament." icon={FaUsers} />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {teams.map((t) => (
                  <div
                    key={t._id}
                    onClick={() => navigate(`/teams/${t._id}`)}
                    className="p-5 rounded-2xl border border-gray-100 bg-gray-50/60 hover:bg-white hover:shadow-md transition-all cursor-pointer space-y-3"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-3xl p-2 bg-white rounded-xl shadow-sm">{t.logo || '🛡️'}</span>
                      <div>
                        <h4 className="font-extrabold text-sm text-dark">{t.name}</h4>
                        <p className="text-xs text-gray-500">Captain: {t.captain}</p>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-gray-200/60 flex justify-between items-center text-xs text-gray-500 font-medium">
                      <span>{t.players?.length || 0} Registered Players</span>
                      <span className="text-primary font-bold">View Roster →</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

      </div>

      {/* ADMIN EDIT TOURNAMENT MODAL */}
      {isAdmin && (
        <Modal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} title="Edit Tournament Details">
          <form onSubmit={handleSaveTournament} className="space-y-4">
            {formError && <div className="p-3 bg-rose-50 border border-rose-200 text-rose-600 text-xs font-bold rounded-xl">{formError}</div>}
            
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Tournament Name *</label>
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
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Sport *</label>
                <select
                  required
                  value={editSport}
                  onChange={(e) => setEditSport(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-bold text-gray-700 bg-white"
                >
                  {sports.map((s) => (
                    <option key={s._id} value={s._id}>{s.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Format *</label>
                <select
                  value={editFormat}
                  onChange={(e) => setEditFormat(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-bold text-gray-700 bg-white"
                >
                  <option value="League">League</option>
                  <option value="Knockout">Knockout</option>
                  <option value="Round Robin">Round Robin</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Start Date *</label>
                <input
                  type="date"
                  required
                  value={editStartDate}
                  onChange={(e) => setEditStartDate(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">End Date *</label>
                <input
                  type="date"
                  required
                  value={editEndDate}
                  onChange={(e) => setEditEndDate(e.target.value)}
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
                  value={editVenue}
                  onChange={(e) => setEditVenue(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Max Teams *</label>
                <input
                  type="number"
                  min="2"
                  max="64"
                  required
                  value={editMaxTeams}
                  onChange={(e) => setEditMaxTeams(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Description *</label>
              <textarea
                rows="3"
                required
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
              ></textarea>
            </div>

            <div className="pt-4 border-t border-gray-100 flex justify-end gap-3">
              <button type="button" onClick={() => setIsEditModalOpen(false)} className="px-5 py-2 rounded-xl border border-gray-200 text-xs font-bold text-gray-600">Cancel</button>
              <button type="submit" disabled={formLoading} className="px-6 py-2 rounded-xl bg-primary text-white text-xs font-bold shadow-md">Save Changes</button>
            </div>
          </form>
        </Modal>
      )}

    </div>
  );
};

export default TournamentDetails;
