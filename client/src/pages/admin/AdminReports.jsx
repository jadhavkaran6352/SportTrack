import React, { useState, useEffect } from 'react';
import { FaChartBar, FaPrint, FaTrophy, FaUsers, FaTable, FaFileAlt } from 'react-icons/fa';
import { tournamentService } from '../../services/tournamentService';
import { teamService } from '../../services/teamService';
import LoadingSpinner from '../../components/LoadingSpinner';

const AdminReports = () => {
  const [tournaments, setTournaments] = useState([]);
  const [selectedTourneyId, setSelectedTourneyId] = useState('');
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTourneys = async () => {
      try {
        const tData = await tournamentService.getTournaments();
        setTournaments(tData);
        if (tData.length > 0) {
          setSelectedTourneyId(tData[0]._id);
        }
      } catch (err) {
        console.error('Error fetching tournaments for report:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchTourneys();
  }, []);

  useEffect(() => {
    if (!selectedTourneyId) return;

    const loadReport = async () => {
      try {
        const [overview, teams, matches, standings] = await Promise.all([
          tournamentService.getTournamentOverview(selectedTourneyId),
          tournamentService.getTournamentTeams(selectedTourneyId),
          tournamentService.getTournamentMatches(selectedTourneyId),
          tournamentService.getTournamentPointsTable(selectedTourneyId),
        ]);
        setReportData({ overview, teams, matches, standings });
      } catch (err) {
        console.error('Error loading report data:', err);
      }
    };
    loadReport();
  }, [selectedTourneyId]);

  const handlePrint = () => {
    window.print();
  };

  if (loading) return <LoadingSpinner text="Generating Report Engine..." />;

  const currentT = tournaments.find(t => t._id === selectedTourneyId);

  return (
    <div className="space-y-8">
      
      {/* Action Header */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 bg-white p-6 rounded-3xl border border-gray-100 shadow-sm print:hidden">
        <div>
          <h2 className="text-2xl font-black text-dark flex items-center gap-2.5">
            <FaChartBar className="text-accent" />
            <span>Tournament Audit & Reports</span>
          </h2>
          <p className="text-xs text-gray-500 mt-0.5">Generate printable tournament status reports, standings and team rosters</p>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={selectedTourneyId}
            onChange={(e) => setSelectedTourneyId(e.target.value)}
            className="px-4 py-2.5 rounded-xl border border-gray-200 text-xs font-bold text-gray-700 bg-white"
          >
            {tournaments.map((t) => (
              <option key={t._id} value={t._id}>{t.name}</option>
            ))}
          </select>

          <button
            onClick={handlePrint}
            className="bg-primary hover:bg-blue-900 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-md transition flex items-center gap-2"
          >
            <FaPrint />
            <span>Print Report</span>
          </button>
        </div>
      </div>

      {/* Printable Report Document */}
      {reportData && (
        <div className="bg-white rounded-3xl p-8 sm:p-12 border border-gray-100 shadow-sm space-y-8 text-dark">
          
          {/* Header */}
          <div className="border-b-2 border-slate-900 pb-6 flex justify-between items-start">
            <div>
              <span className="text-[10px] font-black uppercase tracking-widest text-accent block">OFFICIAL TOURNAMENT REPORT</span>
              <h1 className="text-3xl font-black text-slate-900">{currentT?.name}</h1>
              <p className="text-xs text-gray-600 mt-1">
                Sport: <strong>{currentT?.sport?.name}</strong> • Format: <strong>{currentT?.format}</strong> • Status: <strong>{currentT?.status}</strong>
              </p>
            </div>
            <div className="text-right text-xs text-gray-500">
              <p>Generated: {new Date().toLocaleDateString()}</p>
              <p>Venue: {currentT?.venue}</p>
            </div>
          </div>

          {/* Section 1: Executive Summary */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-primary border-b border-gray-100 pb-1">
              1. Executive Summary
            </h3>
            <div className="grid grid-cols-4 gap-4">
              <div className="p-4 bg-gray-50 rounded-xl text-center">
                <span className="text-xl font-bold">{reportData.teams.length}</span>
                <p className="text-[11px] text-gray-500">Registered Teams</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-xl text-center">
                <span className="text-xl font-bold">{reportData.matches.length}</span>
                <p className="text-[11px] text-gray-500">Total Matches</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-xl text-center">
                <span className="text-xl font-bold text-emerald-600">
                  {reportData.matches.filter(m => m.status === 'Completed').length}
                </span>
                <p className="text-[11px] text-gray-500">Matches Concluded</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-xl text-center">
                <span className="text-xl font-bold text-accent">
                  {reportData.matches.filter(m => m.status === 'Upcoming' || m.status === 'Live').length}
                </span>
                <p className="text-[11px] text-gray-500">Remaining Matches</p>
              </div>
            </div>
          </div>

          {/* Section 2: Standings Table */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-primary border-b border-gray-100 pb-1">
              2. Official Tournament Standings
            </h3>
            {reportData.standings.length === 0 ? (
              <p className="text-xs text-gray-400">No standings data computed yet.</p>
            ) : (
              <table className="min-w-full divide-y divide-gray-200 text-xs text-left">
                <thead className="bg-slate-900 text-white uppercase font-bold">
                  <tr>
                    <th className="px-3 py-2 text-center">Rank</th>
                    <th className="px-3 py-2">Team Name</th>
                    <th className="px-3 py-2 text-center">P</th>
                    <th className="px-3 py-2 text-center">W</th>
                    <th className="px-3 py-2 text-center">D</th>
                    <th className="px-3 py-2 text-center">L</th>
                    <th className="px-3 py-2 text-center">Diff</th>
                    <th className="px-3 py-2 text-center font-bold">Points</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {reportData.standings.map((r) => (
                    <tr key={r.team?._id}>
                      <td className="px-3 py-2 text-center font-bold">{r.position}</td>
                      <td className="px-3 py-2 font-bold">{r.team?.name}</td>
                      <td className="px-3 py-2 text-center">{r.played}</td>
                      <td className="px-3 py-2 text-center text-emerald-600 font-bold">{r.won}</td>
                      <td className="px-3 py-2 text-center">{r.draw}</td>
                      <td className="px-3 py-2 text-center text-rose-600">{r.lost}</td>
                      <td className="px-3 py-2 text-center">{r.diff}</td>
                      <td className="px-3 py-2 text-center font-bold text-primary">{r.points}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* Section 3: Registered Teams Directory */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-primary border-b border-gray-100 pb-1">
              3. Participating Teams Directory
            </h3>
            <div className="grid grid-cols-2 gap-4 text-xs">
              {reportData.teams.map((t) => (
                <div key={t._id} className="p-3 bg-gray-50 rounded-xl border border-gray-100 space-y-1">
                  <h4 className="font-bold text-dark text-sm">{t.name}</h4>
                  <p><strong>Captain:</strong> {t.captain} • <strong>Coach:</strong> {t.coach}</p>
                  <p className="text-gray-500">Contact: {t.contact}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Footer Signature */}
          <div className="pt-12 border-t border-gray-200 flex justify-between items-end text-xs text-gray-400">
            <div>
              <p>SportTrack Tournament Management System</p>
              <p>All data verified by Tournament Organizing Committee.</p>
            </div>
            <div className="text-center">
              <div className="w-40 border-b border-gray-400 mb-1"></div>
              <p>Authorized Signature</p>
            </div>
          </div>

        </div>
      )}

    </div>
  );
};

export default AdminReports;
