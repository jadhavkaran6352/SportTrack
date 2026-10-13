import React from 'react';
import { FaFutbol, FaUndo, FaClock, FaSquare, FaExchangeAlt, FaShieldAlt } from 'react-icons/fa';

const FootballScoreboard = ({ match, isAdmin, onUpdateScore }) => {
  const data = match.scoringData || {};

  const scoreA = match.score?.teamA || 0;
  const scoreB = match.score?.teamB || 0;

  const half = data.half || '1st Half';
  const matchTime = data.matchTime || '00:00';
  const addedTime = data.addedTime || '+0';
  const events = match.events || data.events || [];
  const stats = data.stats || {
    possessionA: 52,
    possessionB: 48,
    shotsA: 8,
    shotsB: 6,
    shotsOnTargetA: 4,
    shotsOnTargetB: 3,
    foulsA: 9,
    foulsB: 11,
    cornersA: 5,
    cornersB: 4,
  };

  const handleAction = (type, teamSide, extraText = '') => {
    if (!isAdmin) return;

    let newScoreA = scoreA;
    let newScoreB = scoreB;
    const teamName = teamSide === 'A' ? match.teamA?.name : match.teamB?.name;
    const newEvents = [...events];
    let newResultText = match.resultText;

    if (type === 'goal') {
      if (teamSide === 'A') newScoreA += 1;
      if (teamSide === 'B') newScoreB += 1;
      newEvents.push({
        id: Date.now().toString(),
        time: matchTime,
        team: teamName,
        type: 'goal',
        description: `⚽ Goal! ${teamName} (${newScoreA} - ${newScoreB})`,
      });
    } else if (type === 'yellow') {
      newEvents.push({
        id: Date.now().toString(),
        time: matchTime,
        team: teamName,
        type: 'yellow',
        description: `🟨 Yellow Card — ${teamName}`,
      });
    } else if (type === 'red') {
      newEvents.push({
        id: Date.now().toString(),
        time: matchTime,
        team: teamName,
        type: 'red',
        description: `🟥 Red Card — ${teamName}`,
      });
    } else if (type === 'sub') {
      newEvents.push({
        id: Date.now().toString(),
        time: matchTime,
        team: teamName,
        type: 'sub',
        description: `🔄 Substitution — ${teamName}`,
      });
    }

    let winner = match.winner;
    if (newScoreA > newScoreB) {
      winner = match.teamA?._id;
      newResultText = `${match.teamA?.name} won ${newScoreA}–${newScoreB}`;
    } else if (newScoreB > newScoreA) {
      winner = match.teamB?._id;
      newResultText = `${match.teamB?.name} won ${newScoreB}–${newScoreA}`;
    } else {
      winner = null;
      newResultText = `Match Drawn ${newScoreA}–${newScoreB}`;
    }

    onUpdateScore({
      teamA: newScoreA,
      teamB: newScoreB,
      status: match.status === 'Upcoming' ? 'Live' : match.status,
      winner,
      resultText: newResultText,
      events: newEvents,
      scoringData: {
        ...data,
        half,
        matchTime,
        stats,
      }
    });
  };

  const handleHalfChange = (newHalf) => {
    if (!isAdmin) return;
    onUpdateScore({
      scoringData: {
        ...data,
        half: newHalf,
      }
    });
  };

  const handleUndo = () => {
    if (!isAdmin || events.length === 0) return;
    const newEvents = [...events];
    const last = newEvents.pop();

    let newScoreA = scoreA;
    let newScoreB = scoreB;
    if (last.type === 'goal') {
      if (last.team === match.teamA?.name) newScoreA = Math.max(0, newScoreA - 1);
      if (last.team === match.teamB?.name) newScoreB = Math.max(0, newScoreB - 1);
    }

    onUpdateScore({
      teamA: newScoreA,
      teamB: newScoreB,
      events: newEvents,
    });
  };

  return (
    <div className="space-y-6">
      
      {/* 1. FOOTBALL LIVE MATCH HEADER */}
      <div className="bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-800 space-y-6">
        
        {/* Period & Clock Header */}
        <div className="flex justify-between items-center border-b border-slate-800 pb-4 text-xs font-bold">
          <div className="flex items-center gap-2">
            <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-3 py-1 rounded-full uppercase tracking-wider text-[11px]">
              ⚽ {half}
            </span>
            <span className="text-slate-300 flex items-center gap-1">
              <FaClock className="text-slate-400" /> {matchTime} {addedTime !== '+0' ? `(${addedTime})` : ''}
            </span>
          </div>

          <span className="text-emerald-400 font-extrabold tracking-wider uppercase text-[11px]">
            {match.status === 'Completed' ? 'FULL TIME' : 'LIVE MATCH'}
          </span>
        </div>

        {/* Big Head-to-Head Football Score */}
        <div className="grid grid-cols-3 items-center text-center gap-4 py-2">
          
          <div className="space-y-2">
            <span className="text-4xl p-3 bg-white/10 rounded-2xl inline-block shadow-sm">
              {match.teamA?.logo || '🛡️'}
            </span>
            <h3 className="font-black text-base sm:text-xl text-white">{match.teamA?.name}</h3>
          </div>

          <div className="space-y-1">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest block">GOALS</span>
            <div className="px-6 py-2 rounded-2xl bg-white text-slate-900 font-black text-4xl sm:text-6xl shadow-2xl tracking-tight inline-block">
              {scoreA} - {scoreB}
            </div>
            <p className="text-[11px] text-emerald-400 font-bold mt-1">
              {scoreA > scoreB ? `${match.teamA?.name} leading` : scoreB > scoreA ? `${match.teamB?.name} leading` : 'Level'}
            </p>
          </div>

          <div className="space-y-2">
            <span className="text-4xl p-3 bg-white/10 rounded-2xl inline-block shadow-sm">
              {match.teamB?.logo || '⚡'}
            </span>
            <h3 className="font-black text-base sm:text-xl text-white">{match.teamB?.name}</h3>
          </div>

        </div>

      </div>

      {/* 2. MATCH TIMELINE & STATS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Timeline Events */}
        <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm space-y-4">
          <h4 className="font-extrabold text-sm text-dark flex items-center gap-2">
            <span>⏱️ Match Events Timeline</span>
          </h4>

          <div className="space-y-2.5 max-h-64 overflow-y-auto custom-scrollbar pr-1">
            {events.length === 0 ? (
              <p className="text-xs text-gray-400 italic py-4 text-center">No key events recorded yet.</p>
            ) : (
              events.map((ev, idx) => (
                <div key={idx} className="p-2.5 rounded-xl bg-slate-50 border border-gray-100 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2 font-bold text-dark">
                    <span className="text-gray-400">{ev.time || '—'}</span>
                    <span>{ev.description}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Match Statistics */}
        <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm space-y-4">
          <h4 className="font-extrabold text-sm text-dark">📊 Match Statistics</h4>
          <div className="space-y-3 text-xs">
            
            {/* Possession */}
            <div>
              <div className="flex justify-between font-bold mb-1">
                <span>{match.teamA?.name} ({stats.possessionA}%)</span>
                <span>Possession</span>
                <span>({stats.possessionB}%) {match.teamB?.name}</span>
              </div>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden flex">
                <div className="bg-primary h-full" style={{ width: `${stats.possessionA}%` }}></div>
                <div className="bg-accent h-full" style={{ width: `${stats.possessionB}%` }}></div>
              </div>
            </div>

            {/* Shots */}
            <div className="flex justify-between py-1.5 border-b border-gray-50 font-medium">
              <span className="font-bold text-primary">{stats.shotsA}</span>
              <span className="text-gray-500">Total Shots</span>
              <span className="font-bold text-accent">{stats.shotsB}</span>
            </div>

            {/* Shots on Target */}
            <div className="flex justify-between py-1.5 border-b border-gray-50 font-medium">
              <span className="font-bold text-primary">{stats.shotsOnTargetA}</span>
              <span className="text-gray-500">Shots on Target</span>
              <span className="font-bold text-accent">{stats.shotsOnTargetB}</span>
            </div>

            {/* Fouls */}
            <div className="flex justify-between py-1.5 border-b border-gray-50 font-medium">
              <span className="font-bold text-primary">{stats.foulsA}</span>
              <span className="text-gray-500">Fouls Committed</span>
              <span className="font-bold text-accent">{stats.foulsB}</span>
            </div>

            {/* Corners */}
            <div className="flex justify-between py-1.5 font-medium">
              <span className="font-bold text-primary">{stats.cornersA}</span>
              <span className="text-gray-500">Corner Kicks</span>
              <span className="font-bold text-accent">{stats.cornersB}</span>
            </div>

          </div>
        </div>

      </div>

      {/* 3. ADMIN FOOTBALL CONTROLS */}
      {isAdmin && (
        <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl space-y-4 border border-slate-800">
          <div className="flex flex-wrap justify-between items-center gap-2 border-b border-slate-800 pb-3">
            <h4 className="font-extrabold text-base text-white flex items-center gap-2">
              <span>⚡ Football Scoring & Event Controls</span>
              <span className="text-[10px] bg-emerald-600 text-white px-2 py-0.5 rounded-full font-bold uppercase">Admin</span>
            </h4>

            <div className="flex items-center gap-2">
              <select
                value={half}
                onChange={(e) => handleHalfChange(e.target.value)}
                className="bg-slate-800 text-xs font-bold text-slate-200 border border-slate-700 px-3 py-1.5 rounded-xl cursor-pointer"
              >
                <option value="1st Half">1st Half</option>
                <option value="Half Time">Half Time</option>
                <option value="2nd Half">2nd Half</option>
                <option value="Extra Time">Extra Time</option>
                <option value="Full Time">Full Time</option>
              </select>

              <button
                onClick={handleUndo}
                className="bg-slate-800 hover:bg-slate-700 text-amber-400 text-xs font-bold px-3 py-1.5 rounded-xl border border-slate-700 flex items-center gap-1.5"
              >
                <FaUndo /> <span>Undo Event</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
            <button
              onClick={() => handleAction('goal', 'A')}
              className="p-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs transition shadow-md shadow-emerald-600/30"
            >
              ⚽ Goal {match.teamA?.name}
            </button>
            <button
              onClick={() => handleAction('goal', 'B')}
              className="p-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs transition shadow-md shadow-emerald-600/30"
            >
              ⚽ Goal {match.teamB?.name}
            </button>
            <button
              onClick={() => handleAction('yellow', 'A')}
              className="p-3 rounded-2xl bg-amber-600 hover:bg-amber-500 text-white font-black text-xs transition"
            >
              🟨 Yellow ({match.teamA?.name})
            </button>
            <button
              onClick={() => handleAction('yellow', 'B')}
              className="p-3 rounded-2xl bg-amber-600 hover:bg-amber-500 text-white font-black text-xs transition"
            >
              🟨 Yellow ({match.teamB?.name})
            </button>
            <button
              onClick={() => handleAction('red', 'A')}
              className="p-3 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white font-black text-xs transition"
            >
              🟥 Red ({match.teamA?.name})
            </button>
            <button
              onClick={() => handleAction('red', 'B')}
              className="p-3 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white font-black text-xs transition"
            >
              🟥 Red ({match.teamB?.name})
            </button>
          </div>
        </div>
      )}

    </div>
  );
};

export default FootballScoreboard;
