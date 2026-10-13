import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaMedal, FaTrophy, FaCalendarAlt, FaStar, FaArrowRight } from 'react-icons/fa';
import { resultService } from '../services/resultService';
import { tournamentService } from '../services/tournamentService';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

const Results = () => {
  const navigate = useNavigate();
  const [results, setResults] = useState([]);
  const [champions, setChampions] = useState([]);
  const [tournaments, setTournaments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTourney, setSelectedTourney] = useState('all');

  useEffect(() => {
    const fetchResultsData = async () => {
      try {
        const [resultsData, champsData, tourneysData] = await Promise.all([
          resultService.getResults(),
          resultService.getChampionsSummary(),
          tournamentService.getTournaments(),
        ]);
        setResults(resultsData);
        setChampions(champsData);
        setTournaments(tourneysData);
      } catch (err) {
        console.error('Error fetching results:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchResultsData();
  }, []);

  const filteredResults = results.filter((r) => {
    return selectedTourney === 'all' || (r.tournament?._id || r.tournament) === selectedTourney;
  });

  if (loading) return <LoadingSpinner text="Fetching Tournament Results & Champions..." />;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-primary to-slate-900 text-white rounded-3xl p-8 sm:p-10 shadow-lg relative overflow-hidden">
        <div className="relative z-10 max-w-2xl space-y-3">
          <span className="text-xs font-bold text-accent uppercase tracking-wider">Hall of Fame</span>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">Tournament Champions & Results</h1>
          <p className="text-sm text-slate-300">
            Celebrate tournament winners, runner-ups, and review final match outcomes across all completed sporting events.
          </p>
        </div>
      </div>

      {/* CHAMPIONS PODIUM SECTION */}
      <section className="space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold text-xl">
            <FaTrophy />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-dark">Tournament Champions</h2>
            <p className="text-xs text-gray-500">Official tournament winners and finalists</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {champions.filter(c => c.champion).map((item) => (
            <div
              key={item.tournament?._id}
              className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm hover:shadow-xl transition-all space-y-6 flex flex-col justify-between"
            >
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-accent uppercase tracking-wider block">
                  {item.tournament?.sport?.name}
                </span>
                <h3 className="font-extrabold text-lg text-dark leading-snug">
                  {item.tournament?.name}
                </h3>
              </div>

              {/* Champion Card Box */}
              <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-500/10 via-yellow-500/10 to-amber-500/10 border border-amber-500/20 flex items-center gap-4">
                <span className="text-4xl p-2 bg-white rounded-xl shadow-sm">
                  {item.champion?.logo || '🏆'}
                </span>
                <div>
                  <span className="text-[10px] font-extrabold uppercase tracking-widest text-amber-600 flex items-center gap-1">
                    <FaMedal /> 🏆 TOURNAMENT CHAMPION
                  </span>
                  <h4 className="text-base font-black text-dark">{item.champion?.name}</h4>
                  <p className="text-xs text-gray-500">Captain: {item.champion?.captain}</p>
                </div>
              </div>

              {/* Runner Up Box */}
              {item.runnerUp && (
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 flex items-center gap-3.5 text-xs">
                  <span className="text-2xl">{item.runnerUp?.logo || '🥈'}</span>
                  <div>
                    <span className="text-[10px] font-bold uppercase text-slate-500">🥈 Runner-Up</span>
                    <h5 className="font-bold text-dark">{item.runnerUp?.name}</h5>
                  </div>
                </div>
              )}

              <button
                onClick={() => navigate(`/tournaments/${item.tournament?._id}`)}
                className="w-full bg-slate-50 hover:bg-primary hover:text-white text-primary text-xs font-bold py-2.5 rounded-xl border border-gray-100 transition text-center"
              >
                View Tournament Standings
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* COMPLETED MATCH RESULTS */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 pb-2 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold text-xl">
              <FaMedal />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-dark">Match Results Log</h2>
              <p className="text-xs text-gray-500">Final scores from all completed fixtures</p>
            </div>
          </div>

          <div>
            <select
              value={selectedTourney}
              onChange={(e) => setSelectedTourney(e.target.value)}
              className="px-4 py-2.5 rounded-xl border border-gray-200 text-xs font-bold text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              <option value="all">All Tournaments</option>
              {tournaments.map((t) => (
                <option key={t._id} value={t._id}>{t.name}</option>
              ))}
            </select>
          </div>
        </div>

        {filteredResults.length === 0 ? (
          <EmptyState title="No Results Recorded" message="No match results have been entered for this selection." icon={FaMedal} />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredResults.map((res) => (
              <div
                key={res._id}
                onClick={() => res.match?._id && navigate(`/matches/${res.match._id}`)}
                className="p-6 rounded-3xl border border-gray-100 bg-white hover:shadow-lg hover:border-emerald-500/30 transition-all cursor-pointer space-y-4"
              >
                <div className="flex justify-between items-center text-xs font-bold text-gray-500">
                  <span className="text-primary">{res.tournament?.name}</span>
                  <span>📅 {new Date(res.resultDate).toLocaleDateString()}</span>
                </div>

                <div className="flex items-center justify-between font-bold text-sm py-1">
                  <div className="flex items-center gap-2 flex-1">
                    <span className="text-xl">{res.match?.teamA?.logo || '🛡️'}</span>
                    <span className="text-dark truncate">{res.match?.teamA?.name}</span>
                  </div>
                  <div className="px-4 py-2 bg-slate-900 text-white rounded-2xl font-black text-base shadow-inner">
                    {res.score?.teamA} - {res.score?.teamB}
                  </div>
                  <div className="flex items-center gap-2 flex-1 justify-end">
                    <span className="text-dark truncate text-right">{res.match?.teamB?.name}</span>
                    <span className="text-xl">{res.match?.teamB?.logo || '⚡'}</span>
                  </div>
                </div>

                <div className="pt-2 border-t border-gray-50 flex justify-between items-center text-xs">
                  <div className="flex items-center gap-1.5 text-emerald-600 font-bold">
                    <FaTrophy className="text-accent" />
                    <span>Winner: {res.winner?.name || 'Draw'}</span>
                  </div>
                  <span className="text-primary font-bold">Match Summary →</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

    </div>
  );
};

export default Results;
