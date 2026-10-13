import React from 'react';
import { FaClock, FaUndo } from 'react-icons/fa';

const GenericScoreboard = ({ match, sportName = 'Sports', isAdmin, onUpdateScore }) => {
  const data = match.scoringData || {};

  const scoreA = match.score?.teamA || 0;
  const scoreB = match.score?.teamB || 0;
  const matchTime = data.matchTime || 'Live';

  const handleScoreChange = (teamSide, delta) => {
    if (!isAdmin) return;

    let newScoreA = scoreA;
    let newScoreB = scoreB;
    if (teamSide === 'A') newScoreA = Math.max(0, newScoreA + delta);
    if (teamSide === 'B') newScoreB = Math.max(0, newScoreB + delta);

    let winner = match.winner;
    let newResultText = match.resultText;
    if (newScoreA > newScoreB) {
      winner = match.teamA?._id;
      newResultText = `${match.teamA?.name} won ${newScoreA}–${newScoreB}`;
    } else if (newScoreB > newScoreA) {
      winner = match.teamB?._id;
      newResultText = `${match.teamB?.name} won ${newScoreB}–${newScoreA}`;
    } else {
      winner = null;
      newResultText = `Match Tied ${newScoreA}–${newScoreB}`;
    }

    onUpdateScore({
      teamA: newScoreA,
      teamB: newScoreB,
      winner,
      resultText: newResultText,
      scoringData: {
        ...data,
        matchTime,
      }
    });
  };

  return (
    <div className="space-y-6">
      
      {/* GENERIC SPORT SCORE HEADER */}
      <div className="bg-gradient-to-br from-slate-900 via-primary to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-800 space-y-6">
        
        <div className="flex justify-between items-center border-b border-slate-800 pb-4 text-xs font-bold">
          <span className="bg-white/20 text-white border border-white/30 px-3 py-1 rounded-full uppercase tracking-wider text-[11px]">
            🏆 {sportName} Match
          </span>
          <span className="text-slate-300 flex items-center gap-1">
            <FaClock className="text-slate-400" /> {matchTime}
          </span>
        </div>

        <div className="grid grid-cols-3 items-center text-center gap-4 py-2">
          <div className="space-y-2">
            <span className="text-4xl p-3 bg-white/10 rounded-2xl inline-block shadow-sm">
              {match.teamA?.logo || '🛡️'}
            </span>
            <h3 className="font-black text-base sm:text-xl text-white">{match.teamA?.name}</h3>
          </div>

          <div className="space-y-1">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest block">SCORE</span>
            <div className="px-6 py-2 rounded-2xl bg-white text-slate-900 font-black text-4xl sm:text-6xl shadow-2xl tracking-tight inline-block">
              {scoreA} - {scoreB}
            </div>
            <p className="text-[11px] text-accent font-bold mt-1">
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

      {/* ADMIN GENERIC CONTROLS */}
      {isAdmin && (
        <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl space-y-4 border border-slate-800">
          <h4 className="font-extrabold text-base text-white">⚡ Score Adjustment Controls</h4>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <button onClick={() => handleScoreChange('A', 1)} className="p-3 bg-primary rounded-2xl font-black text-xs hover:bg-blue-800 transition">+1 ({match.teamA?.name})</button>
            <button onClick={() => handleScoreChange('A', -1)} className="p-3 bg-slate-800 rounded-2xl font-black text-xs hover:bg-slate-700 transition">-1 ({match.teamA?.name})</button>
            <button onClick={() => handleScoreChange('B', 1)} className="p-3 bg-accent rounded-2xl font-black text-xs hover:bg-orange-600 transition">+1 ({match.teamB?.name})</button>
            <button onClick={() => handleScoreChange('B', -1)} className="p-3 bg-slate-800 rounded-2xl font-black text-xs hover:bg-slate-700 transition">-1 ({match.teamB?.name})</button>
          </div>
        </div>
      )}

    </div>
  );
};

export default GenericScoreboard;
