import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  FaCalendarAlt, 
  FaUsers, 
  FaUserFriends, 
  FaArrowRight, 
  FaStopwatch,
  FaMapMarkerAlt,
  FaFire,
  FaTable
} from 'react-icons/fa';
import { tournamentService } from '../services/tournamentService';
import { matchService } from '../services/matchService';
import { teamService } from '../services/teamService';
import LoadingSpinner from '../components/LoadingSpinner';
import Badge from '../components/Badge';

const Home = () => {
  const navigate = useNavigate();
  const [tournaments, setTournaments] = useState([]);
  const [matches, setMatches] = useState([]);
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        const [tData, mData, teamData] = await Promise.all([
          tournamentService.getTournaments(),
          matchService.getMatches(),
          teamService.getTeams(),
        ]);

        setTournaments(tData);
        setMatches(mData);
        setTeams(teamData);
      } catch (err) {
        console.error('Error fetching cricket home data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchHomeData();
  }, []);

  if (loading) return <LoadingSpinner text="Loading Cricket Tournament Hub..." />;

  const liveMatch = matches.find(m => m.status === 'Live') || matches[0];

  return (
    <div className="space-y-10 py-6">
      
      {/* 1. CRICKET HERO SECTION */}
      <section className="bg-slate-900 text-white rounded-3xl p-8 sm:p-12 shadow-xl border border-slate-800 relative overflow-hidden">
        <div className="max-w-3xl space-y-5">
          <div className="inline-flex items-center gap-2 bg-accent/20 text-accent border border-accent/30 px-3.5 py-1 rounded-full text-xs font-bold">
            <span>🏏</span>
            <span>Cricket Tournament Management System</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
            Manage, Score & Track <span className="text-accent">Cricket Tournaments</span>
          </h1>

          <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
            Live ball-by-ball scorecards, overs calculation, chase targets, player statistics, and automated tournament standings for T20, ODI, and college cricket leagues.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              to="/tournaments"
              className="bg-accent hover:bg-orange-600 text-white text-xs sm:text-sm font-bold px-6 py-3 rounded-xl shadow-md shadow-accent/25 transition flex items-center gap-2"
            >
              <span>Explore Tournaments</span>
              <FaArrowRight className="text-xs" />
            </Link>

            <Link
              to="/matches"
              className="bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs sm:text-sm font-bold px-6 py-3 rounded-xl border border-slate-700 transition flex items-center gap-2"
            >
              <FaStopwatch className="text-emerald-400" />
              <span>Live Matches & Scores</span>
            </Link>
          </div>
        </div>

        {/* Quick Cricket Metrics Banner */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-8 mt-8 border-t border-slate-800">
          <div className="space-y-0.5">
            <span className="text-2xl sm:text-3xl font-black text-white">{tournaments.length}</span>
            <p className="text-xs text-slate-400 font-medium">Cricket Leagues</p>
          </div>
          <div className="space-y-0.5">
            <span className="text-2xl sm:text-3xl font-black text-emerald-400">{matches.length}</span>
            <p className="text-xs text-slate-400 font-medium">Matches Scheduled</p>
          </div>
          <div className="space-y-0.5">
            <span className="text-2xl sm:text-3xl font-black text-accent">{teams.length}</span>
            <p className="text-xs text-slate-400 font-medium">Cricket Clubs</p>
          </div>
          <div className="space-y-0.5">
            <span className="text-2xl sm:text-3xl font-black text-blue-400">
              {teams.reduce((acc, t) => acc + (t.players?.length || 0), 0) || 24}
            </span>
            <p className="text-xs text-slate-400 font-medium">Registered Athletes</p>
          </div>
        </div>
      </section>

      {/* 2. FEATURED LIVE CRICKET SCORECARD (IF LIVE) */}
      {liveMatch && (
        <section className="space-y-3">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-bold text-dark flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping"></span>
              <span>Featured Match Center</span>
            </h2>
            <Link to={`/matches/${liveMatch._id}`} className="text-xs font-bold text-primary hover:underline">
              Open Full Live Scorecard →
            </Link>
          </div>

          <div 
            onClick={() => navigate(`/matches/${liveMatch._id}`)}
            className="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 text-white p-6 sm:p-8 rounded-3xl shadow-xl border border-slate-800 cursor-pointer hover:border-primary/50 transition-all space-y-4"
          >
            <div className="flex justify-between items-center text-xs font-bold border-b border-slate-800 pb-3">
              <span className="text-accent">{liveMatch.tournament?.name} • {liveMatch.matchType}</span>
              <Badge status={liveMatch.status} />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-center">
              {/* Team Scores */}
              <div className="space-y-3">
                <div className="flex justify-between items-center text-base sm:text-lg font-extrabold">
                  <div className="flex items-center gap-2.5">
                    <span className="text-2xl">{liveMatch.teamA?.logo || '🏏'}</span>
                    <span>{liveMatch.teamA?.name}</span>
                  </div>
                  <span className="text-slate-300">
                    {liveMatch.scoringData?.innings1?.runs !== undefined 
                      ? `${liveMatch.scoringData.innings1.runs}/${liveMatch.scoringData.innings1.wickets || 0} (20.0 ov)`
                      : `${liveMatch.score?.teamA} Runs`}
                  </span>
                </div>

                <div className="flex justify-between items-center text-base sm:text-lg font-extrabold text-amber-300">
                  <div className="flex items-center gap-2.5">
                    <span className="text-2xl">{liveMatch.teamB?.logo || '⚡'}</span>
                    <span>{liveMatch.teamB?.name}</span>
                  </div>
                  <span className="text-white text-xl sm:text-2xl font-black">
                    {liveMatch.scoringData?.innings2?.runs !== undefined 
                      ? `${liveMatch.scoringData.innings2.runs}/${liveMatch.scoringData.innings2.wickets || 0} (17.3 ov)`
                      : `${liveMatch.score?.teamB} Runs`}
                  </span>
                </div>
              </div>

              {/* Chase Status Box */}
              <div className="p-4 bg-slate-800/80 rounded-2xl border border-slate-700/60 text-center space-y-1.5">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">TARGET CHASE</span>
                <p className="text-sm font-extrabold text-emerald-400">
                  {liveMatch.resultText || `${liveMatch.teamB?.name} need 39 runs from 15 balls to win`}
                </p>
                <p className="text-[11px] text-slate-300">Target: 181 • CRR: 8.11 • RRR: 15.60</p>
              </div>
            </div>

            <div className="pt-2 flex justify-between items-center text-xs text-slate-400">
              <span>📍 {liveMatch.venue}</span>
              <span className="text-accent font-bold">Click to Score or View Live →</span>
            </div>
          </div>
        </section>
      )}

      {/* 3. CRICKET TOURNAMENTS */}
      <section className="space-y-4">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-xl font-bold text-dark">Cricket Tournaments</h2>
            <p className="text-xs text-gray-500">Active and upcoming cricket championships</p>
          </div>
          <Link to="/tournaments" className="text-xs font-bold text-primary hover:underline flex items-center gap-1">
            <span>View All</span>
            <FaArrowRight className="text-[10px]" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {tournaments.map((t) => (
            <div
              key={t._id}
              onClick={() => navigate(`/tournaments/${t._id}`)}
              className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm hover:shadow-lg transition-all cursor-pointer space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="flex justify-between items-start">
                  <span className="text-xs font-bold bg-primary/10 text-primary px-3 py-1 rounded-full">
                    🏏 {t.format} Cricket
                  </span>
                  <Badge status={t.status} />
                </div>

                <div>
                  <h3 className="font-extrabold text-base text-dark hover:text-primary transition">{t.name}</h3>
                  <p className="text-xs text-gray-500 line-clamp-2 mt-1">{t.description}</p>
                </div>
              </div>

              <div className="space-y-1.5 text-xs text-gray-500 border-t border-gray-50 pt-3">
                <div className="flex items-center gap-2">
                  <FaCalendarAlt className="text-primary text-xs" />
                  <span>{new Date(t.startDate).toLocaleDateString()} - {new Date(t.endDate).toLocaleDateString()}</span>
                </div>
                <div className="flex items-center gap-2">
                  <FaMapMarkerAlt className="text-rose-500 text-xs" />
                  <span className="truncate">{t.venue}</span>
                </div>
              </div>

              <div className="pt-2 flex justify-between items-center text-xs font-bold">
                <span className="text-gray-400">Max {t.maxTeams} Teams</span>
                <span className="text-primary hover:underline">Tournament Hub →</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. CRICKET TEAMS & CLUBS */}
      <section className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-sm space-y-4">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-xl font-bold text-dark">Participating Cricket Clubs</h2>
            <p className="text-xs text-gray-500">Teams competing in the championship</p>
          </div>
          <Link to="/teams" className="text-xs font-bold text-primary hover:underline">
            View All Squads →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {teams.map((team) => (
            <div
              key={team._id}
              onClick={() => navigate(`/teams/${team._id}`)}
              className="p-4 rounded-2xl bg-gray-50/80 hover:bg-blue-50/40 border border-gray-100 hover:border-primary/20 transition-all cursor-pointer flex items-center gap-3.5"
            >
              <span className="text-3xl p-2 bg-white rounded-xl shadow-sm">{team.logo || '🏏'}</span>
              <div className="min-w-0">
                <h4 className="font-extrabold text-sm text-dark truncate">{team.name}</h4>
                <p className="text-xs text-gray-500 truncate">Capt: {team.captain}</p>
                <span className="text-[10px] text-primary font-bold">{team.players?.length || 0} Athletes</span>
              </div>
            </div>
          ))}
        </div>
      </section>

    </div>
  );
};

export default Home;
