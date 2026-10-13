import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaChartLine, FaTrophy, FaMedal, FaStar, FaUserAstronaut, FaFire } from 'react-icons/fa';
import { playerService } from '../services/playerService';
import { tournamentService } from '../services/tournamentService';
import LoadingSpinner from '../components/LoadingSpinner';

const Statistics = () => {
  const navigate = useNavigate();
  const [topPlayers, setTopPlayers] = useState([]);
  const [tournaments, setTournaments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [playersData, tourneysData] = await Promise.all([
          playerService.getTopStats(),
          tournamentService.getTournaments(),
        ]);
        setTopPlayers(playersData);
        setTournaments(tourneysData);
      } catch (err) {
        console.error('Error fetching statistics:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return <LoadingSpinner text="Computing Player Leaderboards & Stats..." />;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-primary to-slate-900 text-white rounded-3xl p-8 sm:p-10 shadow-lg relative overflow-hidden">
        <div className="relative z-10 max-w-2xl space-y-3">
          <span className="text-xs font-bold text-accent uppercase tracking-wider">Analytics & Leaderboards</span>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">Athlete Statistics & Rankings</h1>
          <p className="text-sm text-slate-300">
            Comprehensive breakdown of top scorers, best performance ratings, and tournament match MVPs.
          </p>
        </div>
      </div>

      {/* TOP 3 PODIUM */}
      {topPlayers.length >= 3 && (
        <section className="space-y-6">
          <div className="flex items-center gap-2">
            <FaFire className="text-accent text-xl" />
            <h2 className="text-2xl font-bold text-dark">Top 3 MVP Athletes</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end">
            
            {/* Rank 2 */}
            <div 
              onClick={() => navigate(`/players/${topPlayers[1]._id}`)}
              className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm hover:shadow-xl transition-all cursor-pointer text-center space-y-4 order-2 md:order-1"
            >
              <div className="w-20 h-20 rounded-full bg-slate-100 border-4 border-slate-300 flex items-center justify-center font-black text-2xl text-slate-600 mx-auto shadow-inner">
                🥈 2
              </div>
              <div>
                <h3 className="font-extrabold text-lg text-dark">{topPlayers[1].name}</h3>
                <p className="text-xs text-gray-500">{topPlayers[1].team?.name}</p>
              </div>
              <div className="p-3 bg-slate-50 rounded-2xl text-xs font-bold text-primary">
                {topPlayers[1].statistics?.runs || topPlayers[1].statistics?.goals || topPlayers[1].statistics?.points || 0} Total Points
              </div>
            </div>

            {/* Rank 1 (Tallest) */}
            <div 
              onClick={() => navigate(`/players/${topPlayers[0]._id}`)}
              className="bg-gradient-to-b from-amber-500/10 to-white rounded-3xl p-8 border-2 border-amber-500/30 shadow-xl hover:shadow-2xl transition-all cursor-pointer text-center space-y-4 order-1 md:order-2 transform -translate-y-4"
            >
              <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-amber-400 to-yellow-500 flex items-center justify-center font-black text-4xl text-white mx-auto shadow-lg shadow-amber-500/30 animate-bounce">
                👑
              </div>
              <div>
                <span className="text-[11px] font-black uppercase tracking-widest text-amber-600">🥇 Overall #1 Performer</span>
                <h3 className="font-black text-2xl text-dark mt-1">{topPlayers[0].name}</h3>
                <p className="text-xs text-gray-500">{topPlayers[0].team?.name}</p>
              </div>
              <div className="p-4 bg-amber-50 rounded-2xl text-sm font-black text-amber-700 shadow-inner">
                {topPlayers[0].statistics?.runs || topPlayers[0].statistics?.goals || topPlayers[0].statistics?.points || 0} Total Points / Score
              </div>
            </div>

            {/* Rank 3 */}
            <div 
              onClick={() => navigate(`/players/${topPlayers[2]._id}`)}
              className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm hover:shadow-xl transition-all cursor-pointer text-center space-y-4 order-3"
            >
              <div className="w-20 h-20 rounded-full bg-amber-50 border-4 border-amber-200 flex items-center justify-center font-black text-2xl text-amber-800 mx-auto shadow-inner">
                🥉 3
              </div>
              <div>
                <h3 className="font-extrabold text-lg text-dark">{topPlayers[2].name}</h3>
                <p className="text-xs text-gray-500">{topPlayers[2].team?.name}</p>
              </div>
              <div className="p-3 bg-slate-50 rounded-2xl text-xs font-bold text-primary">
                {topPlayers[2].statistics?.runs || topPlayers[2].statistics?.goals || topPlayers[2].statistics?.points || 0} Total Points
              </div>
            </div>

          </div>
        </section>
      )}

      {/* FULL LEADERBOARD TABLE */}
      <section className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-sm space-y-6">
        <h3 className="text-xl font-bold text-dark">Overall Athlete Leaderboard</h3>

        <div className="overflow-x-auto rounded-2xl border border-gray-100 shadow-sm">
          <table className="min-w-full divide-y divide-gray-200 text-sm text-left">
            <thead className="bg-slate-900 text-white text-xs uppercase tracking-wider font-semibold">
              <tr>
                <th className="px-4 py-3.5 text-center">Rank</th>
                <th className="px-4 py-3.5">Athlete</th>
                <th className="px-4 py-3.5">Team</th>
                <th className="px-4 py-3.5">Tournament</th>
                <th className="px-4 py-3.5 text-center">Matches</th>
                <th className="px-4 py-3.5 text-center">Wins</th>
                <th className="px-4 py-3.5 text-center">Points / Runs / Goals</th>
                <th className="px-4 py-3.5 text-center">Rating</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100 font-medium">
              {topPlayers.map((p, index) => (
                <tr 
                  key={p._id} 
                  onClick={() => navigate(`/players/${p._id}`)}
                  className="hover:bg-blue-50/40 transition cursor-pointer"
                >
                  <td className="px-4 py-3.5 text-center font-bold text-dark">
                    {index === 0 ? '🥇 1' : index === 1 ? '🥈 2' : index === 2 ? '🥉 3' : `#${index + 1}`}
                  </td>
                  <td className="px-4 py-3.5 flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary font-extrabold text-xs flex items-center justify-center">
                      #{p.jerseyNumber}
                    </div>
                    <div>
                      <span className="font-bold text-dark block">{p.name}</span>
                      <span className="text-[11px] text-gray-400">{p.position}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 font-semibold text-gray-700">{p.team?.name || 'Unassigned'}</td>
                  <td className="px-4 py-3.5 text-xs text-primary font-bold">{p.tournament?.name}</td>
                  <td className="px-4 py-3.5 text-center text-gray-600">{p.statistics?.matchesPlayed || 0}</td>
                  <td className="px-4 py-3.5 text-center text-emerald-600 font-bold">{p.statistics?.wins || 0}</td>
                  <td className="px-4 py-3.5 text-center font-extrabold text-primary">
                    {p.statistics?.runs || p.statistics?.goals || p.statistics?.points || 0}
                  </td>
                  <td className="px-4 py-3.5 text-center">
                    <span className="bg-purple-50 text-purple-700 px-2.5 py-0.5 rounded-full text-xs font-bold">
                      {p.statistics?.performance || 'Good'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

    </div>
  );
};

export default Statistics;
