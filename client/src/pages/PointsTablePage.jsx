import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FaTable, FaTrophy, FaMedal } from 'react-icons/fa';
import { tournamentService } from '../services/tournamentService';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

const PointsTablePage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [tournaments, setTournaments] = useState([]);
  const [selectedTourneyId, setSelectedTourneyId] = useState('');
  const [pointsTable, setPointsTable] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tableLoading, setTableLoading] = useState(false);

  useEffect(() => {
    const fetchTourneys = async () => {
      try {
        const data = await tournamentService.getTournaments();
        setTournaments(data);
        const urlId = searchParams.get('tournament');
        if (urlId) {
          setSelectedTourneyId(urlId);
        } else if (data.length > 0) {
          setSelectedTourneyId(data[0]._id);
        }
      } catch (err) {
        console.error('Error fetching tournaments:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchTourneys();
  }, [searchParams]);

  useEffect(() => {
    if (!selectedTourneyId) return;

    const fetchTable = async () => {
      setTableLoading(true);
      try {
        const data = await tournamentService.getTournamentPointsTable(selectedTourneyId);
        setPointsTable(data);
      } catch (err) {
        console.error('Error fetching points table:', err);
      } finally {
        setTableLoading(false);
      }
    };
    fetchTable();
  }, [selectedTourneyId]);

  const handleSelectTournament = (id) => {
    setSelectedTourneyId(id);
    searchParams.set('tournament', id);
    setSearchParams(searchParams);
  };

  if (loading) return <LoadingSpinner text="Loading Points Tables..." />;

  const currentTourney = tournaments.find(t => t._id === selectedTourneyId);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-primary to-slate-900 text-white rounded-3xl p-8 sm:p-10 shadow-lg relative overflow-hidden">
        <div className="relative z-10 max-w-2xl space-y-3">
          <span className="text-xs font-bold text-accent uppercase tracking-wider">Live Standings</span>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">Tournament Points Tables</h1>
          <p className="text-sm text-slate-300">
            Real-time standings automatically computed from completed match results, point differentials, wins, and losses.
          </p>
        </div>
      </div>

      {/* Tournament Selector Pills */}
      <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-2 overflow-x-auto custom-scrollbar">
        {tournaments.map((t) => (
          <button
            key={t._id}
            onClick={() => handleSelectTournament(t._id)}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-2 ${
              selectedTourneyId === t._id
                ? 'bg-primary text-white shadow-md shadow-primary/25 scale-[1.02]'
                : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
            }`}
          >
            <FaTrophy className={selectedTourneyId === t._id ? 'text-accent' : 'text-gray-400'} />
            <span>{t.name}</span>
          </button>
        ))}
      </div>

      {/* Main Standings Table Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2 pb-4 border-b border-gray-100">
          <div>
            <h3 className="text-xl font-bold text-dark">{currentTourney?.name || 'Points Table'}</h3>
            <p className="text-xs text-gray-500">
              Sport: {currentTourney?.sport?.name} • Format: {currentTourney?.format}
            </p>
          </div>
          <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-xl self-start sm:self-auto">
            Rule: 3 pts Win, 1 pt Draw, 0 pt Loss
          </span>
        </div>

        {tableLoading ? (
          <LoadingSpinner text="Computing Standings..." />
        ) : pointsTable.length === 0 ? (
          <EmptyState title="No Standings Data" message="No matches have concluded in this tournament to compute standings." icon={FaTable} />
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-gray-100 shadow-sm">
            <table className="min-w-full divide-y divide-gray-200 text-sm text-left">
              <thead className="bg-slate-900 text-white text-xs uppercase tracking-wider font-semibold">
                <tr>
                  <th className="px-4 py-3.5 text-center">Rank</th>
                  <th className="px-4 py-3.5">Team</th>
                  <th className="px-4 py-3.5 text-center">P</th>
                  <th className="px-4 py-3.5 text-center">W</th>
                  <th className="px-4 py-3.5 text-center">D</th>
                  <th className="px-4 py-3.5 text-center">L</th>
                  <th className="px-4 py-3.5 text-center">Score For</th>
                  <th className="px-4 py-3.5 text-center">Score Against</th>
                  <th className="px-4 py-3.5 text-center">Diff</th>
                  <th className="px-4 py-3.5 text-center font-extrabold text-accent">Points</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-100 font-medium">
                {pointsTable.map((row) => (
                  <tr key={row.team?._id} className="hover:bg-blue-50/40 transition">
                    <td className="px-4 py-3.5 text-center font-bold text-dark">
                      {row.position === 1 ? '🥇 1' : row.position === 2 ? '🥈 2' : row.position === 3 ? '🥉 3' : row.position}
                    </td>
                    <td className="px-4 py-3.5 flex items-center gap-2.5 font-bold text-dark">
                      <span>{row.team?.logo || '🛡️'}</span>
                      <span>{row.team?.name}</span>
                    </td>
                    <td className="px-4 py-3.5 text-center text-gray-600">{row.played}</td>
                    <td className="px-4 py-3.5 text-center text-emerald-600 font-bold">{row.won}</td>
                    <td className="px-4 py-3.5 text-center text-yellow-600">{row.draw}</td>
                    <td className="px-4 py-3.5 text-center text-rose-600">{row.lost}</td>
                    <td className="px-4 py-3.5 text-center text-gray-600">{row.scoreFor}</td>
                    <td className="px-4 py-3.5 text-center text-gray-600">{row.scoreAgainst}</td>
                    <td className="px-4 py-3.5 text-center font-semibold">{row.diff > 0 ? `+${row.diff}` : row.diff}</td>
                    <td className="px-4 py-3.5 text-center font-extrabold text-base text-primary bg-blue-50/50">{row.points}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default PointsTablePage;
