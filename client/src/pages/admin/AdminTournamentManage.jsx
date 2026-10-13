import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  FaTrophy, 
  FaUsers, 
  FaUserFriends, 
  FaCalendarAlt, 
  FaStopwatch, 
  FaTable, 
  FaMedal, 
  FaPlus, 
  FaEdit, 
  FaTrash, 
  FaArrowLeft,
  FaCheckCircle,
  FaExchangeAlt
} from 'react-icons/fa';
import { tournamentService } from '../../services/tournamentService';
import { teamService } from '../../services/teamService';
import { playerService } from '../../services/playerService';
import { matchService } from '../../services/matchService';
import { sportService } from '../../services/sportService';
import Modal from '../../components/Modal';
import LoadingSpinner from '../../components/LoadingSpinner';
import Badge from '../../components/Badge';
import EmptyState from '../../components/EmptyState';

const AdminTournamentManage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');

  const [tournament, setTournament] = useState(null);
  const [sports, setSports] = useState([]);
  const [teams, setTeams] = useState([]);
  const [players, setPlayers] = useState([]);
  const [matches, setMatches] = useState([]);
  const [results, setResults] = useState([]);
  const [pointsTable, setPointsTable] = useState([]);
  const [loading, setLoading] = useState(true);
  const [successMessage, setSuccessMessage] = useState('');

  // Modals
  const [isTourneyModalOpen, setIsTourneyModalOpen] = useState(false);
  const [isTeamModalOpen, setIsTeamModalOpen] = useState(false);
  const [teamModalMode, setTeamModalMode] = useState('add');
  const [editingTeamId, setEditingTeamId] = useState(null);

  const [isPlayerModalOpen, setIsPlayerModalOpen] = useState(false);
  const [playerModalMode, setPlayerModalMode] = useState('add');
  const [editingPlayerId, setEditingPlayerId] = useState(null);

  const [isFixtureModalOpen, setIsFixtureModalOpen] = useState(false);
  const [isScoreModalOpen, setIsScoreModalOpen] = useState(false);

  // Tournament Edit Form
  const [tName, setTName] = useState('');
  const [tSport, setTSport] = useState('');
  const [tDescription, setTDescription] = useState('');
  const [tStartDate, setTStartDate] = useState('');
  const [tEndDate, setTEndDate] = useState('');
  const [tVenue, setTVenue] = useState('');
  const [tFormat, setTFormat] = useState('League');
  const [tMaxTeams, setTMaxTeams] = useState(8);
  const [tStatus, setTStatus] = useState('Upcoming');
  const [tImage, setTImage] = useState('');

  // Team Form
  const [teamName, setTeamName] = useState('');
  const [teamCaptain, setTeamCaptain] = useState('');
  const [teamCoach, setTeamCoach] = useState('');
  const [teamContact, setTeamContact] = useState('');
  const [teamLogo, setTeamLogo] = useState('🛡️');

  // Player Form
  const [playerName, setPlayerName] = useState('');
  const [playerJersey, setPlayerJersey] = useState('');
  const [playerPosition, setPlayerPosition] = useState('');
  const [playerTeamId, setPlayerTeamId] = useState('');
  const [playerAge, setPlayerAge] = useState('');
  const [playerMatches, setPlayerMatches] = useState(0);
  const [playerWins, setPlayerWins] = useState(0);
  const [playerPoints, setPlayerPoints] = useState(0);

  // Fixture Form
  const [fixtureTeamA, setFixtureTeamA] = useState('');
  const [fixtureTeamB, setFixtureTeamB] = useState('');
  const [fixtureDate, setFixtureDate] = useState('');
  const [fixtureTime, setFixtureTime] = useState('10:00 AM');
  const [fixtureVenue, setFixtureVenue] = useState('');
  const [fixtureType, setFixtureType] = useState('League Match');

  // Score Form
  const [activeMatch, setActiveMatch] = useState(null);
  const [scoreA, setScoreA] = useState(0);
  const [scoreB, setScoreB] = useState(0);
  const [matchStatus, setMatchStatus] = useState('Completed');
  const [matchWinner, setMatchWinner] = useState('');

  const [formError, setFormError] = useState('');
  const [formLoading, setFormLoading] = useState(false);

  const statusOptions = ['Upcoming', 'Ongoing', 'Completed', 'Postponed', 'Cancelled'];

  const loadAll = async () => {
    try {
      const [tDoc, tTeams, tPlayers, tMatches, tResults, tPoints, sList] = await Promise.all([
        tournamentService.getTournamentById(id),
        tournamentService.getTournamentTeams(id),
        tournamentService.getTournamentPlayers(id),
        tournamentService.getTournamentMatches(id),
        tournamentService.getTournamentResults(id),
        tournamentService.getTournamentPointsTable(id),
        sportService.getSports({ status: 'Active' }),
      ]);

      setTournament(tDoc);
      setTeams(tTeams);
      setPlayers(tPlayers);
      setMatches(tMatches);
      setResults(tResults);
      setPointsTable(tPoints);
      setSports(sList);

      if (tTeams.length >= 2) {
        if (!fixtureTeamA) setFixtureTeamA(tTeams[0]._id);
        if (!fixtureTeamB) setFixtureTeamB(tTeams[1]._id);
        if (!playerTeamId) setPlayerTeamId(tTeams[0]._id);
      }
    } catch (err) {
      console.error('Error loading tournament manage data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, [id]);

  const showSuccess = (msg) => {
    setSuccessMessage(msg);
    setTimeout(() => setSuccessMessage(''), 4000);
  };

  // Open Tournament Edit Modal
  const openEditTournamentModal = () => {
    setTName(tournament.name || '');
    setTSport(tournament.sport?._id || tournament.sport || '');
    setTDescription(tournament.description || '');
    setTStartDate(tournament.startDate ? new Date(tournament.startDate).toISOString().split('T')[0] : '');
    setTEndDate(tournament.endDate ? new Date(tournament.endDate).toISOString().split('T')[0] : '');
    setTVenue(tournament.venue || '');
    setTFormat(tournament.format || 'League');
    setTMaxTeams(tournament.maxTeams || 8);
    setTStatus(tournament.status || 'Upcoming');
    setTImage(tournament.image || '');
    setFormError('');
    setIsTourneyModalOpen(true);
  };

  // Save Tournament Edit
  const handleSaveTournament = async (e) => {
    e.preventDefault();
    setFormLoading(true);
    setFormError('');

    if (new Date(tStartDate) > new Date(tEndDate)) {
      setFormError('Start date cannot be after end date');
      setFormLoading(false);
      return;
    }

    try {
      await tournamentService.updateTournament(tournament._id, {
        name: tName.trim(),
        sport: tSport,
        description: tDescription.trim(),
        startDate: tStartDate,
        endDate: tEndDate,
        venue: tVenue.trim(),
        format: tFormat,
        maxTeams: Number(tMaxTeams),
        status: tStatus,
        image: tImage,
      });
      setIsTourneyModalOpen(false);
      showSuccess('Tournament updated successfully!');
      loadAll();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to update tournament');
    } finally {
      setFormLoading(false);
    }
  };

  // Quick Change Status
  const handleStatusChange = async (newStatus) => {
    try {
      await tournamentService.updateTournament(tournament._id, { status: newStatus });
      showSuccess(`Status changed to ${newStatus}!`);
      loadAll();
    } catch (err) {
      alert(err.response?.data?.message || 'Error updating status');
    }
  };

  // Team Modals
  const openAddTeamModal = () => {
    setTeamModalMode('add');
    setEditingTeamId(null);
    setTeamName('');
    setTeamCaptain('');
    setTeamCoach('');
    setTeamContact('');
    setTeamLogo('🛡️');
    setFormError('');
    setIsTeamModalOpen(true);
  };

  const openEditTeamModal = (team) => {
    setTeamModalMode('edit');
    setEditingTeamId(team._id);
    setTeamName(team.name || '');
    setTeamCaptain(team.captain || '');
    setTeamCoach(team.coach || '');
    setTeamContact(team.contact || '');
    setTeamLogo(team.logo || '🛡️');
    setFormError('');
    setIsTeamModalOpen(true);
  };

  const handleSaveTeam = async (e) => {
    e.preventDefault();
    setFormLoading(true);
    setFormError('');
    try {
      const payload = {
        name: teamName.trim(),
        captain: teamCaptain.trim(),
        coach: teamCoach.trim(),
        contact: teamContact.trim(),
        tournament: id,
        logo: teamLogo,
      };

      if (teamModalMode === 'add') {
        await teamService.createTeam(payload);
        showSuccess('Team registered successfully!');
      } else {
        await teamService.updateTeam(editingTeamId, payload);
        showSuccess('Team updated successfully!');
      }
      setIsTeamModalOpen(false);
      loadAll();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Error saving team');
    } finally {
      setFormLoading(false);
    }
  };

  // Player Modals
  const openAddPlayerModal = () => {
    setPlayerModalMode('add');
    setEditingPlayerId(null);
    setPlayerName('');
    setPlayerJersey('');
    setPlayerPosition('');
    setPlayerAge('');
    setPlayerMatches(0);
    setPlayerWins(0);
    setPlayerPoints(0);
    if (teams.length > 0) setPlayerTeamId(teams[0]._id);
    setFormError('');
    setIsPlayerModalOpen(true);
  };

  const openEditPlayerModal = (p) => {
    setPlayerModalMode('edit');
    setEditingPlayerId(p._id);
    setPlayerName(p.name || '');
    setPlayerJersey(p.jerseyNumber !== undefined ? p.jerseyNumber : '');
    setPlayerPosition(p.position || '');
    setPlayerTeamId(p.team?._id || p.team || '');
    setPlayerAge(p.age || '');
    setPlayerMatches(p.statistics?.matchesPlayed || 0);
    setPlayerWins(p.statistics?.wins || 0);
    setPlayerPoints(p.statistics?.runs || p.statistics?.goals || p.statistics?.points || 0);
    setFormError('');
    setIsPlayerModalOpen(true);
  };

  const handleSavePlayer = async (e) => {
    e.preventDefault();
    setFormLoading(true);
    setFormError('');
    try {
      const payload = {
        name: playerName.trim(),
        jerseyNumber: Number(playerJersey),
        position: playerPosition.trim(),
        team: playerTeamId,
        tournament: id,
        age: playerAge ? Number(playerAge) : undefined,
        statistics: {
          matchesPlayed: Number(playerMatches),
          wins: Number(playerWins),
          runs: Number(playerPoints),
          goals: Number(playerPoints),
          points: Number(playerPoints),
        }
      };

      if (playerModalMode === 'add') {
        await playerService.createPlayer(payload);
        showSuccess('Athlete added successfully!');
      } else {
        await playerService.updatePlayer(editingPlayerId, payload);
        showSuccess('Athlete updated successfully!');
      }
      setIsPlayerModalOpen(false);
      loadAll();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Error saving athlete');
    } finally {
      setFormLoading(false);
    }
  };

  // Handle Create Fixture
  const handleCreateFixture = async (e) => {
    e.preventDefault();
    setFormLoading(true);
    setFormError('');
    if (fixtureTeamA === fixtureTeamB) {
      setFormError('Team A and Team B cannot be the same');
      setFormLoading(false);
      return;
    }
    try {
      await matchService.createMatch({
        tournament: id,
        teamA: fixtureTeamA,
        teamB: fixtureTeamB,
        date: fixtureDate,
        time: fixtureTime,
        venue: fixtureVenue || tournament.venue,
        matchType: fixtureType,
      });
      setIsFixtureModalOpen(false);
      showSuccess('Fixture created successfully!');
      loadAll();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Error scheduling fixture');
    } finally {
      setFormLoading(false);
    }
  };

  // Score Modal
  const openScoreModal = (match) => {
    setActiveMatch(match);
    setScoreA(match.score?.teamA || 0);
    setScoreB(match.score?.teamB || 0);
    setMatchStatus(match.status === 'Completed' ? 'Completed' : 'Completed');
    setMatchWinner(match.winner?._id || '');
    setFormError('');
    setIsScoreModalOpen(true);
  };

  const handleUpdateScore = async (e) => {
    e.preventDefault();
    setFormLoading(true);
    setFormError('');
    try {
      await matchService.updateScore(activeMatch._id, {
        teamA: Number(scoreA),
        teamB: Number(scoreB),
        status: matchStatus,
        winner: matchWinner || null,
      });
      setIsScoreModalOpen(false);
      showSuccess('Score and results updated successfully!');
      loadAll();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Error updating score');
    } finally {
      setFormLoading(false);
    }
  };

  if (loading) return <LoadingSpinner text="Opening Tournament Management Console..." />;
  if (!tournament) return <EmptyState title="Tournament Not Found" message="Could not find tournament" icon={FaTrophy} />;

  const tabs = [
    { id: 'overview', name: 'Overview', icon: FaTrophy },
    { id: 'teams', name: `Teams (${teams.length})`, icon: FaUsers },
    { id: 'players', name: `Players (${players.length})`, icon: FaUserFriends },
    { id: 'fixtures', name: 'Fixtures', icon: FaCalendarAlt },
    { id: 'scores', name: 'Scores & Results', icon: FaStopwatch },
    { id: 'points', name: 'Points Table', icon: FaTable },
  ];

  return (
    <div className="space-y-8">
      
      {/* Back and Title Header */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
        <div className="space-y-1">
          <button
            onClick={() => navigate('/admin/tournaments')}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-500 hover:text-primary transition mb-1"
          >
            <FaArrowLeft />
            <span>Tournaments List</span>
          </button>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-2xl font-black text-dark">{tournament.name}</h2>
            <Badge status={tournament.status} />
          </div>
          <p className="text-xs text-gray-500">
            Sport: <strong>{tournament.sport?.name}</strong> • Format: <strong>{tournament.format}</strong> • Venue: <strong>{tournament.venue}</strong>
          </p>
        </div>

        {/* Action Controls & Quick Status Selector */}
        <div className="flex flex-wrap items-center gap-3">
          
          {/* Quick Change Status */}
          <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl">
            <span className="text-[11px] font-bold text-slate-500 flex items-center gap-1">
              <FaExchangeAlt className="text-[10px]" /> Status:
            </span>
            <select
              value={tournament.status}
              onChange={(e) => handleStatusChange(e.target.value)}
              className="bg-white text-xs font-extrabold text-slate-800 rounded-lg px-2 py-1 border border-slate-200 cursor-pointer focus:outline-none"
            >
              {statusOptions.map((opt) => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          </div>

          <button
            onClick={openEditTournamentModal}
            className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-4 py-2 rounded-xl transition flex items-center gap-1.5 shadow-sm"
          >
            <FaEdit className="text-accent" /> <span>Edit Tournament</span>
          </button>

          <button
            onClick={openAddTeamModal}
            className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3.5 py-2 rounded-xl transition flex items-center gap-1.5 shadow-sm"
          >
            <FaPlus /> <span>Add Team</span>
          </button>
          <button
            onClick={openAddPlayerModal}
            className="bg-primary hover:bg-blue-900 text-white text-xs font-bold px-3.5 py-2 rounded-xl transition flex items-center gap-1.5 shadow-sm"
          >
            <FaPlus /> <span>Add Player</span>
          </button>
          <button
            onClick={() => { 
              setFixtureVenue(tournament.venue); 
              setFixtureDate(new Date().toISOString().split('T')[0]);
              setFormError(''); 
              setIsFixtureModalOpen(true); 
            }}
            className="bg-accent hover:bg-orange-600 text-white text-xs font-bold px-3.5 py-2 rounded-xl transition flex items-center gap-1.5 shadow-sm"
          >
            <FaPlus /> <span>Create Fixture</span>
          </button>
        </div>
      </div>

      {/* Success Notification */}
      {successMessage && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold flex items-center gap-2 animate-in fade-in">
          <span>✓</span>
          <span>{successMessage}</span>
        </div>
      )}

      {/* Tabs */}
      <div className="bg-white rounded-2xl p-2 border border-gray-100 shadow-sm flex items-center gap-1.5 overflow-x-auto custom-scrollbar">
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
                  ? 'bg-primary text-white shadow-md shadow-primary/25 scale-[1.02]' 
                  : 'text-gray-600 hover:bg-gray-100 hover:text-dark'}
              `}
            >
              <Icon className={isActive ? 'text-accent' : 'text-gray-400'} />
              <span>{tab.name}</span>
            </button>
          );
        })}
      </div>

      {/* TAB CONTENT */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-sm min-h-[400px]">
        
        {/* OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-bold text-dark">Tournament Overview</h3>
              <button
                onClick={openEditTournamentModal}
                className="bg-slate-50 hover:bg-slate-100 text-primary border border-gray-200 text-xs font-bold px-3 py-1.5 rounded-xl transition flex items-center gap-1.5"
              >
                <FaEdit /> <span>Edit Information</span>
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="p-4 rounded-2xl bg-blue-50/60 border border-blue-100 text-center">
                <span className="text-2xl font-black text-primary">{teams.length} / {tournament.maxTeams}</span>
                <p className="text-xs font-bold text-gray-500 mt-1">Teams Enrolled</p>
              </div>
              <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-100 text-center">
                <span className="text-2xl font-black text-emerald-600">{players.length}</span>
                <p className="text-xs font-bold text-gray-500 mt-1">Total Athletes</p>
              </div>
              <div className="p-4 rounded-2xl bg-amber-50/60 border border-amber-100 text-center">
                <span className="text-2xl font-black text-accent">{matches.length}</span>
                <p className="text-xs font-bold text-gray-500 mt-1">Scheduled Matches</p>
              </div>
              <div className="p-4 rounded-2xl bg-purple-50/60 border border-purple-100 text-center">
                <span className="text-2xl font-black text-purple-600">{results.length}</span>
                <p className="text-xs font-bold text-gray-500 mt-1">Completed Results</p>
              </div>
            </div>

            <div className="p-6 bg-gray-50/70 rounded-2xl border border-gray-100 space-y-2 text-sm">
              <p><strong className="text-dark">Dates:</strong> {new Date(tournament.startDate).toLocaleDateString()} to {new Date(tournament.endDate).toLocaleDateString()}</p>
              <p><strong className="text-dark">Venue:</strong> {tournament.venue}</p>
              <p><strong className="text-dark">Format:</strong> {tournament.format}</p>
              <p><strong className="text-dark">Description:</strong> {tournament.description}</p>
            </div>
          </div>
        )}

        {/* TEAMS */}
        {activeTab === 'teams' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-bold text-dark">Teams Enrolled</h3>
              <button
                onClick={openAddTeamModal}
                className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3.5 py-2 rounded-xl transition flex items-center gap-1.5"
              >
                <FaPlus /> <span>Add Team</span>
              </button>
            </div>

            {teams.length === 0 ? (
              <EmptyState title="No Teams" message="Add teams participating in this tournament." icon={FaUsers} />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {teams.map((t) => (
                  <div key={t._id} className="p-5 rounded-2xl border border-gray-100 bg-gray-50/60 flex flex-col justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <span className="text-3xl p-2 bg-white rounded-xl shadow-sm">{t.logo || '🛡️'}</span>
                      <div className="min-w-0">
                        <h4 className="font-bold text-sm text-dark truncate">{t.name}</h4>
                        <p className="text-xs text-gray-500">Captain: {t.captain}</p>
                        <p className="text-xs text-gray-500">Coach: {t.coach}</p>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-gray-200/60 flex justify-between items-center">
                      <span className="text-xs text-primary font-semibold">{t.players?.length || 0} Players</span>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => openEditTeamModal(t)}
                          className="p-1.5 rounded-lg bg-blue-50 text-primary hover:bg-primary hover:text-white transition"
                          title="Edit Team"
                        >
                          <FaEdit />
                        </button>
                        <button
                          onClick={async () => {
                            if (window.confirm(`Delete ${t.name}?`)) {
                              await teamService.deleteTeam(t._id);
                              showSuccess('Team removed successfully!');
                              loadAll();
                            }
                          }}
                          className="p-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white transition"
                          title="Remove Team"
                        >
                          <FaTrash />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* PLAYERS */}
        {activeTab === 'players' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-bold text-dark">Tournament Players Roster</h3>
              <button
                onClick={openAddPlayerModal}
                className="bg-primary hover:bg-blue-900 text-white text-xs font-bold px-3.5 py-2 rounded-xl transition flex items-center gap-1.5"
              >
                <FaPlus /> <span>Add Player</span>
              </button>
            </div>

            {players.length === 0 ? (
              <EmptyState title="No Players" message="Enroll players into teams for this tournament." icon={FaUserFriends} />
            ) : (
              <div className="overflow-x-auto rounded-2xl border border-gray-100 shadow-sm">
                <table className="min-w-full divide-y divide-gray-100 text-sm text-left">
                  <thead className="bg-slate-900 text-white text-xs uppercase">
                    <tr>
                      <th className="px-4 py-3">Jersey</th>
                      <th className="px-4 py-3">Player Name</th>
                      <th className="px-4 py-3">Position</th>
                      <th className="px-4 py-3">Team</th>
                      <th className="px-4 py-3 text-center">Score / Pts</th>
                      <th className="px-4 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 font-medium">
                    {players.map((p) => (
                      <tr key={p._id} className="hover:bg-slate-50">
                        <td className="px-4 py-3 font-bold text-primary">#{p.jerseyNumber}</td>
                        <td className="px-4 py-3 font-bold text-dark">{p.name}</td>
                        <td className="px-4 py-3 text-xs text-gray-500">{p.position}</td>
                        <td className="px-4 py-3 text-xs font-bold text-accent">{p.team?.name}</td>
                        <td className="px-4 py-3 text-center font-bold text-emerald-600">
                          {p.statistics?.runs || p.statistics?.goals || p.statistics?.points || 0}
                        </td>
                        <td className="px-4 py-3 text-right space-x-1.5">
                          <button
                            onClick={() => openEditPlayerModal(p)}
                            className="p-1.5 rounded-lg bg-blue-50 text-primary hover:bg-primary hover:text-white transition"
                            title="Edit Player"
                          >
                            <FaEdit />
                          </button>
                          <button
                            onClick={async () => {
                              if (window.confirm(`Delete ${p.name}?`)) {
                                await playerService.deletePlayer(p._id);
                                showSuccess('Athlete removed successfully!');
                                loadAll();
                              }
                            }}
                            className="p-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white transition"
                            title="Delete Player"
                          >
                            <FaTrash />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* FIXTURES */}
        {activeTab === 'fixtures' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-bold text-dark">Tournament Fixtures Schedule</h3>
              <button
                onClick={() => { 
                  setFixtureVenue(tournament.venue); 
                  setFixtureDate(new Date().toISOString().split('T')[0]);
                  setFormError(''); 
                  setIsFixtureModalOpen(true); 
                }}
                className="bg-accent hover:bg-orange-600 text-white text-xs font-bold px-3.5 py-2 rounded-xl transition flex items-center gap-1.5"
              >
                <FaPlus /> <span>Create Fixture</span>
              </button>
            </div>

            {matches.length === 0 ? (
              <EmptyState title="No Fixtures" message="Schedule matches between tournament teams." icon={FaCalendarAlt} />
            ) : (
              <div className="space-y-3">
                {matches.map((m) => (
                  <div key={m._id} className="p-4 rounded-2xl border border-gray-100 bg-gray-50/60 flex flex-col md:flex-row justify-between items-center gap-4">
                    <div className="flex items-center gap-3">
                      <Badge status={m.status} />
                      <span className="font-bold text-xs text-dark">{m.matchType}</span>
                    </div>

                    <div className="flex items-center gap-4 font-bold text-sm">
                      <span>{m.teamA?.name}</span>
                      <span className="px-3 py-1 bg-white rounded-xl shadow-sm border border-gray-200">
                        {m.score?.teamA} - {m.score?.teamB}
                      </span>
                      <span>{m.teamB?.name}</span>
                    </div>

                    <div className="flex items-center gap-3 text-xs">
                      <span className="text-gray-500">📅 {new Date(m.date).toLocaleDateString()} at {m.time}</span>
                      <button
                        onClick={() => openScoreModal(m)}
                        className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-3 py-1.5 rounded-lg transition"
                      >
                        Enter Score
                      </button>
                      <button
                        onClick={async () => {
                          if (window.confirm('Delete match?')) {
                            await matchService.deleteMatch(m._id);
                            showSuccess('Match deleted successfully!');
                            loadAll();
                          }
                        }}
                        className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50"
                      >
                        <FaTrash />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* SCORES & RESULTS */}
        {activeTab === 'scores' && (
          <div className="space-y-6">
            <h3 className="text-lg font-bold text-dark">Live Score Center & Results</h3>
            {matches.length === 0 ? (
              <EmptyState title="No Matches" message="Create fixtures first to enter scores." icon={FaStopwatch} />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {matches.map((m) => (
                  <div key={m._id} className="p-5 rounded-2xl border border-gray-100 bg-white shadow-sm space-y-3">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-bold text-primary">{m.matchType}</span>
                      <Badge status={m.status} />
                    </div>

                    <div className="flex justify-between items-center font-extrabold text-sm py-2">
                      <span>{m.teamA?.name}</span>
                      <span className="px-3 py-1 bg-slate-900 text-white rounded-xl">
                        {m.score?.teamA} : {m.score?.teamB}
                      </span>
                      <span>{m.teamB?.name}</span>
                    </div>

                    <div className="pt-2 border-t border-gray-50 flex justify-between items-center">
                      <span className="text-xs text-emerald-600 font-bold">
                        {m.winner ? `Winner: ${m.winner?.name}` : 'Winner: TBD'}
                      </span>
                      <button
                        onClick={() => openScoreModal(m)}
                        className="bg-primary hover:bg-blue-900 text-white text-xs font-bold px-3 py-1.5 rounded-lg transition"
                      >
                        Edit Score / Complete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* POINTS TABLE */}
        {activeTab === 'points' && (
          <div className="space-y-6">
            <h3 className="text-lg font-bold text-dark">Automatic Points Table</h3>
            {pointsTable.length === 0 ? (
              <EmptyState title="Points Table Empty" message="Complete matches to generate standings." icon={FaTable} />
            ) : (
              <div className="overflow-x-auto rounded-2xl border border-gray-100 shadow-sm">
                <table className="min-w-full divide-y divide-gray-200 text-sm text-left">
                  <thead className="bg-slate-900 text-white text-xs uppercase">
                    <tr>
                      <th className="px-4 py-3 text-center">Pos</th>
                      <th className="px-4 py-3">Team</th>
                      <th className="px-4 py-3 text-center">P</th>
                      <th className="px-4 py-3 text-center">W</th>
                      <th className="px-4 py-3 text-center">D</th>
                      <th className="px-4 py-3 text-center">L</th>
                      <th className="px-4 py-3 text-center">Score For</th>
                      <th className="px-4 py-3 text-center">Score Against</th>
                      <th className="px-4 py-3 text-center">Diff</th>
                      <th className="px-4 py-3 text-center font-extrabold text-accent">Pts</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 font-medium">
                    {pointsTable.map((row) => (
                      <tr key={row.team?._id} className="hover:bg-slate-50">
                        <td className="px-4 py-3 text-center font-bold">{row.position}</td>
                        <td className="px-4 py-3 font-bold text-dark">{row.team?.name}</td>
                        <td className="px-4 py-3 text-center">{row.played}</td>
                        <td className="px-4 py-3 text-center text-emerald-600 font-bold">{row.won}</td>
                        <td className="px-4 py-3 text-center">{row.draw}</td>
                        <td className="px-4 py-3 text-center text-rose-600">{row.lost}</td>
                        <td className="px-4 py-3 text-center">{row.scoreFor}</td>
                        <td className="px-4 py-3 text-center">{row.scoreAgainst}</td>
                        <td className="px-4 py-3 text-center">{row.diff}</td>
                        <td className="px-4 py-3 text-center font-bold text-primary bg-blue-50/50">{row.points}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

      </div>

      {/* 0. EDIT TOURNAMENT MODAL */}
      <Modal isOpen={isTourneyModalOpen} onClose={() => setIsTourneyModalOpen(false)} title="Edit Tournament Details">
        <form onSubmit={handleSaveTournament} className="space-y-4">
          {formError && <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-600 text-xs font-bold rounded-xl">{formError}</div>}
          
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Tournament Name *</label>
            <input
              type="text"
              required
              value={tName}
              onChange={(e) => setTName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Sport Category *</label>
              <select
                required
                value={tSport}
                onChange={(e) => setTSport(e.target.value)}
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
                value={tFormat}
                onChange={(e) => setTFormat(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-bold text-gray-700 bg-white"
              >
                <option value="League">League</option>
                <option value="Knockout">Knockout</option>
                <option value="Round Robin">Round Robin</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Start Date *</label>
              <input
                type="date"
                required
                value={tStartDate}
                onChange={(e) => setTStartDate(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">End Date *</label>
              <input
                type="date"
                required
                value={tEndDate}
                onChange={(e) => setTEndDate(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Venue Location *</label>
              <input
                type="text"
                required
                value={tVenue}
                onChange={(e) => setTVenue(e.target.value)}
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
                value={tMaxTeams}
                onChange={(e) => setTMaxTeams(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Status</label>
              <select
                value={tStatus}
                onChange={(e) => setTStatus(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-bold text-gray-700 bg-white"
              >
                {statusOptions.map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Image / Banner URL</label>
              <input
                type="text"
                placeholder="https://example.com/banner.jpg"
                value={tImage}
                onChange={(e) => setTImage(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Description *</label>
            <textarea
              rows="3"
              required
              value={tDescription}
              onChange={(e) => setTDescription(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
            ></textarea>
          </div>

          <div className="pt-4 border-t border-gray-100 flex justify-end gap-3">
            <button type="button" onClick={() => setIsTourneyModalOpen(false)} className="px-5 py-2.5 rounded-xl border border-gray-200 text-xs font-bold text-gray-600">Cancel</button>
            <button type="submit" disabled={formLoading} className="px-6 py-2.5 rounded-xl bg-primary text-white text-xs font-bold shadow-md">Save Changes</button>
          </div>
        </form>
      </Modal>

      {/* 1. ADD / EDIT TEAM MODAL */}
      <Modal isOpen={isTeamModalOpen} onClose={() => setIsTeamModalOpen(false)} title={teamModalMode === 'add' ? 'Register Team in Tournament' : 'Edit Team Information'}>
        <form onSubmit={handleSaveTeam} className="space-y-4">
          {formError && <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-600 text-xs font-bold rounded-xl">{formError}</div>}
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Team Name *</label>
            <input
              type="text"
              required
              placeholder="e.g. DYPCET Warriors"
              value={teamName}
              onChange={(e) => setTeamName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Captain *</label>
              <input
                type="text"
                required
                placeholder="Captain name"
                value={teamCaptain}
                onChange={(e) => setTeamCaptain(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Coach *</label>
              <input
                type="text"
                required
                placeholder="Coach name"
                value={teamCoach}
                onChange={(e) => setTeamCoach(e.target.value)}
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
              value={teamContact}
              onChange={(e) => setTeamContact(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
            />
          </div>
          <div className="flex justify-end gap-3 pt-3">
            <button type="button" onClick={() => setIsTeamModalOpen(false)} className="px-4 py-2 text-xs font-bold text-gray-500">Cancel</button>
            <button type="submit" disabled={formLoading} className="px-5 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold">
              {teamModalMode === 'add' ? 'Add Team' : 'Save Team Changes'}
            </button>
          </div>
        </form>
      </Modal>

      {/* 2. ADD / EDIT PLAYER MODAL */}
      <Modal isOpen={isPlayerModalOpen} onClose={() => setIsPlayerModalOpen(false)} title={playerModalMode === 'add' ? 'Add Tournament Athlete' : 'Edit Athlete Information'}>
        <form onSubmit={handleSavePlayer} className="space-y-4">
          {formError && <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-600 text-xs font-bold rounded-xl">{formError}</div>}
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Player Name *</label>
            <input
              type="text"
              required
              placeholder="Full player name"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Jersey Number *</label>
              <input
                type="number"
                required
                min="0"
                max="999"
                placeholder="e.g. 10"
                value={playerJersey}
                onChange={(e) => setPlayerJersey(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Position *</label>
              <input
                type="text"
                required
                placeholder="e.g. Forward, Batsman, Raider"
                value={playerPosition}
                onChange={(e) => setPlayerPosition(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Select Team (in this tournament) *</label>
            <select
              required
              value={playerTeamId}
              onChange={(e) => setPlayerTeamId(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-bold text-gray-700 bg-white"
            >
              {teams.map((t) => (
                <option key={t._id} value={t._id}>{t.name}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-3 gap-3 border-t border-gray-100 pt-3">
            <div>
              <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1">Matches</label>
              <input
                type="number"
                min="0"
                value={playerMatches}
                onChange={(e) => setPlayerMatches(e.target.value)}
                className="w-full px-3 py-1.5 rounded-xl border border-gray-200 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1">Wins</label>
              <input
                type="number"
                min="0"
                value={playerWins}
                onChange={(e) => setPlayerWins(e.target.value)}
                className="w-full px-3 py-1.5 rounded-xl border border-gray-200 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1">Runs/Goals/Pts</label>
              <input
                type="number"
                min="0"
                value={playerPoints}
                onChange={(e) => setPlayerPoints(e.target.value)}
                className="w-full px-3 py-1.5 rounded-xl border border-gray-200 text-xs"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-3">
            <button type="button" onClick={() => setIsPlayerModalOpen(false)} className="px-4 py-2 text-xs font-bold text-gray-500">Cancel</button>
            <button type="submit" disabled={formLoading} className="px-5 py-2 bg-primary text-white rounded-xl text-xs font-bold">
              {playerModalMode === 'add' ? 'Add Athlete' : 'Save Changes'}
            </button>
          </div>
        </form>
      </Modal>

      {/* 3. CREATE FIXTURE MODAL */}
      <Modal isOpen={isFixtureModalOpen} onClose={() => setIsFixtureModalOpen(false)} title="Schedule Tournament Fixture">
        <form onSubmit={handleCreateFixture} className="space-y-4">
          {formError && <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-600 text-xs font-bold rounded-xl">{formError}</div>}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Team A *</label>
              <select
                required
                value={fixtureTeamA}
                onChange={(e) => setFixtureTeamA(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-bold text-gray-700 bg-white"
              >
                {teams.map((t) => (
                  <option key={t._id} value={t._id}>{t.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Team B *</label>
              <select
                required
                value={fixtureTeamB}
                onChange={(e) => setFixtureTeamB(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-bold text-gray-700 bg-white"
              >
                {teams.map((t) => (
                  <option key={t._id} value={t._id}>{t.name}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Match Date *</label>
              <input
                type="date"
                required
                value={fixtureDate}
                onChange={(e) => setFixtureDate(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Match Time *</label>
              <input
                type="text"
                required
                placeholder="10:00 AM"
                value={fixtureTime}
                onChange={(e) => setFixtureTime(e.target.value)}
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
                value={fixtureVenue}
                onChange={(e) => setFixtureVenue(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Match Stage / Type *</label>
              <input
                type="text"
                required
                placeholder="e.g. League Match 1, Semi-Final"
                value={fixtureType}
                onChange={(e) => setFixtureType(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
              />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-3">
            <button type="button" onClick={() => setIsFixtureModalOpen(false)} className="px-4 py-2 text-xs font-bold text-gray-500">Cancel</button>
            <button type="submit" disabled={formLoading} className="px-5 py-2 bg-accent text-white rounded-xl text-xs font-bold">Schedule Match</button>
          </div>
        </form>
      </Modal>

      {/* 4. ENTER SCORE MODAL */}
      <Modal isOpen={isScoreModalOpen} onClose={() => setIsScoreModalOpen(false)} title="Update Match Score & Declare Outcome">
        {activeMatch && (
          <form onSubmit={handleUpdateScore} className="space-y-4">
            {formError && <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-600 text-xs font-bold rounded-xl">{formError}</div>}
            
            <div className="p-4 bg-slate-50 rounded-2xl text-center space-y-2">
              <span className="text-xs font-bold text-gray-500">{activeMatch.matchType}</span>
              <div className="flex items-center justify-between font-extrabold text-sm text-dark">
                <span>{activeMatch.teamA?.name}</span>
                <span className="text-xs text-accent">VS</span>
                <span>{activeMatch.teamB?.name}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">{activeMatch.teamA?.name} Score</label>
                <input
                  type="number"
                  min="0"
                  required
                  value={scoreA}
                  onChange={(e) => setScoreA(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 text-lg font-black text-center"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">{activeMatch.teamB?.name} Score</label>
                <input
                  type="number"
                  min="0"
                  required
                  value={scoreB}
                  onChange={(e) => setScoreB(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 text-lg font-black text-center"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Status</label>
                <select
                  value={matchStatus}
                  onChange={(e) => setMatchStatus(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-bold text-gray-700 bg-white"
                >
                  <option value="Completed">Completed (Final Score)</option>
                  <option value="Live">Live / In Progress</option>
                  <option value="Upcoming">Upcoming</option>
                  <option value="Postponed">Postponed</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Declare Winner</label>
                <select
                  value={matchWinner}
                  onChange={(e) => setMatchWinner(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-bold text-gray-700 bg-white"
                >
                  <option value="">Auto Detect / Draw</option>
                  <option value={activeMatch.teamA?._id}>{activeMatch.teamA?.name}</option>
                  <option value={activeMatch.teamB?._id}>{activeMatch.teamB?.name}</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-3">
              <button type="button" onClick={() => setIsScoreModalOpen(false)} className="px-4 py-2 text-xs font-bold text-gray-500">Cancel</button>
              <button type="submit" disabled={formLoading} className="px-5 py-2 bg-primary text-white rounded-xl text-xs font-bold">Save Score</button>
            </div>
          </form>
        )}
      </Modal>

    </div>
  );
};

export default AdminTournamentManage;
