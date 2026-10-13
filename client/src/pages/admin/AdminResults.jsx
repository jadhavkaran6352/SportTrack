import React, { useState, useEffect } from 'react';
import { FaMedal, FaTrophy, FaSearch, FaCheckCircle } from 'react-icons/fa';
import { resultService } from '../../services/resultService';
import { tournamentService } from '../../services/tournamentService';
import LoadingSpinner from '../../components/LoadingSpinner';

const AdminResults = () => {
  const [results, setResults] = useState([]);
  const [champions, setChampions] = useState([]);
  const [tournaments, setTournaments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tourneyFilter, setTourneyFilter] = useState('all');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [rData, cData, tData] = await Promise.all([
          resultService.getResults(),
          resultService.getChampionsSummary(),
          tournamentService.getTournaments(),
        ]);
        setResults(rData);
        setChampions(cData);
        setTournaments(tData);
      } catch (err) {
        console.error('Error fetching admin results:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const filteredResults = results.filter((r) => {
    return tourneyFilter === 'all' || (r.tournament?._id || r.tournament) === tourneyFilter;
  });

  if (loading) return <LoadingSpinner text="Loading Results & Champions..." />;

  return (
    <div className="space-y-8">
      
      {/* Header */}
      <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
        <h2 className="text-2xl font-black text-dark flex items-center gap-2.5">
          <FaMedal className="text-accent" />
          <span>Results & Champions Management</span>
        </h2>
        <p className="text-xs text-gray-500 mt-0.5">
          Review completed tournament results, winner declarations, and official championship trophies.
        </p>
      </div>

      {/* Champions Overview */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold text-dark flex items-center gap-2">
          <FaTrophy className="text-amber-500" />
          <span>Tournament Champions & Podium</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {champions.filter(c => c.champion).map((c) => (
            <div key={c.tournament?._id} className="p-6 rounded-3xl bg-white border border-gray-100 shadow-sm space-y-4">
              <div>
                <span className="text-[10px] font-bold text-accent uppercase">{c.tournament?.sport?.name}</span>
                <h4 className="font-extrabold text-base text-dark">{c.tournament?.name}</h4>
              </div>

              <div className="p-4 bg-amber-50/60 rounded-2xl border border-amber-100 flex items-center gap-3">
                <span className="text-3xl p-2 bg-white rounded-xl shadow-sm">{c.champion?.logo || '🏆'}</span>
                <div>
                  <span className="text-[10px] font-black uppercase text-amber-600">🥇 Champion</span>
                  <h5 className="font-extrabold text-sm text-dark">{c.champion?.name}</h5>
                </div>
              </div>

              {c.runnerUp && (
                <div className="p-3 bg-slate-50 rounded-2xl flex items-center gap-3 text-xs">
                  <span className="text-2xl">{c.runnerUp?.logo || '🥈'}</span>
                  <div>
                    <span className="text-[10px] font-bold text-gray-400 uppercase">🥈 Runner Up</span>
                    <p className="font-bold text-dark">{c.runnerUp?.name}</p>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex justify-between items-center">
        <h3 className="text-sm font-bold text-dark">Completed Match History</h3>
        <select
          value={tourneyFilter}
          onChange={(e) => setTourneyFilter(e.target.value)}
          className="px-4 py-2 rounded-xl border border-gray-200 text-xs font-bold text-gray-700 bg-white"
        >
          <option value="all">All Tournaments</option>
          {tournaments.map((t) => (
            <option key={t._id} value={t._id}>{t.name}</option>
          ))}
        </select>
      </div>

      {/* Results Log Table */}
      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-100 text-sm text-left">
            <thead className="bg-slate-900 text-white text-xs uppercase tracking-wider font-semibold">
              <tr>
                <th className="px-6 py-4">Matchup</th>
                <th className="px-6 py-4">Tournament</th>
                <th className="px-6 py-4 text-center">Final Score</th>
                <th className="px-6 py-4">Winner</th>
                <th className="px-6 py-4 text-right">Result Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 font-medium">
              {filteredResults.map((r) => (
                <tr key={r._id} className="hover:bg-slate-50/80 transition">
                  <td className="px-6 py-4 font-bold text-dark">
                    {r.match?.teamA?.name} vs {r.match?.teamB?.name}
                  </td>
                  <td className="px-6 py-4 text-xs font-bold text-primary">{r.tournament?.name}</td>
                  <td className="px-6 py-4 text-center">
                    <span className="px-3 py-1 bg-slate-900 text-white font-extrabold rounded-xl text-xs">
                      {r.score?.teamA} - {r.score?.teamB}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-xs font-bold text-emerald-600">
                    {r.winner ? `🏆 ${r.winner?.name}` : 'Draw'}
                  </td>
                  <td className="px-6 py-4 text-right text-xs text-gray-500">
                    {new Date(r.resultDate).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};

export default AdminResults;
