import React from 'react';
import { FaUndo, FaClock } from 'react-icons/fa';

const BasketballScoreboard = ({ match, isAdmin, onUpdateScore }) => {
  const data = match.scoringData || {};

  const scoreA = match.score?.teamA || 0;
  const scoreB = match.score?.teamB || 0;

  const quarter = data.quarter || 'Q4';
  const gameClock = data.gameClock || '06:32';

  const qBreakdown = data.quarters || {
    q1: { a: Math.floor(scoreA * 0.25), b: Math.floor(scoreB * 0.25) },
    q2: { a: Math.floor(scoreA * 0.25), b: Math.floor(scoreB * 0.25) },
    q3: { a: Math.floor(scoreA * 0.25), b: Math.floor(scoreB * 0.25) },
    q4: { a: scoreA - (3 * Math.floor(scoreA * 0.25)), b: scoreB - (3 * Math.floor(scoreB * 0.25)) },
  };

  const handleScore = (teamSide, pts) => {
    if (!isAdmin) return;

    let newScoreA = scoreA;
    let newScoreB = scoreB;
    if (teamSide === 'A') newScoreA += pts;
    if (teamSide === 'B') newScoreB += pts;

    let winner = match.winner;
    let newResultText = match.resultText;
    if (newScoreA > newScoreB) {
      winner = match.teamA?._id;
      newResultText = `${match.teamA?.name} won ${newScoreA}–${newScoreB}`;
    } else if (newScoreB > newScoreA) {
      winner = match.teamB?._id;
      newResultText = `${match.teamB?.name} won ${newScoreB}–${newScoreA}`;
    }

    onUpdateScore({
      teamA: newScoreA,
      teamB: newScoreB,
      winner,
      resultText: newResultText,
      scoringData: {
        ...data,
        quarter,
        gameClock,
        quarters: qBreakdown,
      }
    });
  };

  return (
    <div className="space-y-6">
      
      {/* BASKETBALL SCORE HEADER */}
      <div className="bg-gradient-to-br from-slate-900 via-orange-950 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-800 space-y-6">
        
        <div className="flex justify-between items-center border-b border-slate-800 pb-4 text-xs font-bold">
          <span className="bg-orange-500/20 text-orange-300 border border-orange-500/30 px-3 py-1 rounded-full uppercase tracking-wider text-[11px]">
            🏀 {quarter}
          </span>
          <span className="text-slate-300 flex items-center gap-1">
            <FaClock className="text-slate-400" /> {gameClock}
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
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest block">TOTAL SCORE</span>
            <div className="px-6 py-2 rounded-2xl bg-white text-slate-900 font-black text-4xl sm:text-6xl shadow-2xl tracking-tight inline-block">
              {scoreA} - {scoreB}
            </div>
            <p className="text-[11px] text-orange-400 font-bold mt-1">
              {scoreA > scoreB ? `${match.teamA?.name} +${scoreA - scoreB}` : scoreB > scoreA ? `${match.teamB?.name} +${scoreB - scoreA}` : 'Tied'}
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

      {/* QUARTERS BREAKDOWN TABLE */}
      <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm space-y-4">
        <h4 className="font-extrabold text-sm text-dark">🏀 Quarter-by-Quarter Breakdown</h4>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-100 text-sm text-center">
            <thead className="bg-slate-900 text-white text-xs uppercase">
              <tr>
                <th className="px-4 py-3 text-left">Team</th>
                <th className="px-4 py-3">Q1</th>
                <th className="px-4 py-3">Q2</th>
                <th className="px-4 py-3">Q3</th>
                <th className="px-4 py-3">Q4</th>
                <th className="px-4 py-3 font-extrabold text-accent">TOTAL</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 font-bold">
              <tr className="hover:bg-slate-50">
                <td className="px-4 py-3 text-left text-dark">{match.teamA?.name}</td>
                <td className="px-4 py-3 text-gray-500">{qBreakdown.q1?.a || 0}</td>
                <td className="px-4 py-3 text-gray-500">{qBreakdown.q2?.a || 0}</td>
                <td className="px-4 py-3 text-gray-500">{qBreakdown.q3?.a || 0}</td>
                <td className="px-4 py-3 text-gray-500">{qBreakdown.q4?.a || 0}</td>
                <td className="px-4 py-3 text-primary text-base font-black">{scoreA}</td>
              </tr>
              <tr className="hover:bg-slate-50">
                <td className="px-4 py-3 text-left text-dark">{match.teamB?.name}</td>
                <td className="px-4 py-3 text-gray-500">{qBreakdown.q1?.b || 0}</td>
                <td className="px-4 py-3 text-gray-500">{qBreakdown.q2?.b || 0}</td>
                <td className="px-4 py-3 text-gray-500">{qBreakdown.q3?.b || 0}</td>
                <td className="px-4 py-3 text-gray-500">{qBreakdown.q4?.b || 0}</td>
                <td className="px-4 py-3 text-accent text-base font-black">{scoreB}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* ADMIN BASKETBALL CONTROLS */}
      {isAdmin && (
        <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl space-y-4 border border-slate-800">
          <h4 className="font-extrabold text-base text-white">⚡ Basketball Point Actions</h4>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <button onClick={() => handleScore('A', 1)} className="p-3 bg-blue-600 rounded-2xl font-black text-xs hover:bg-blue-500 transition">+1 FT ({match.teamA?.name})</button>
            <button onClick={() => handleScore('A', 2)} className="p-3 bg-blue-600 rounded-2xl font-black text-xs hover:bg-blue-500 transition">+2 FG ({match.teamA?.name})</button>
            <button onClick={() => handleScore('A', 3)} className="p-3 bg-emerald-600 rounded-2xl font-black text-xs hover:bg-emerald-500 transition">+3 3PT ({match.teamA?.name})</button>
            <button onClick={() => handleScore('B', 1)} className="p-3 bg-accent rounded-2xl font-black text-xs hover:bg-orange-500 transition">+1 FT ({match.teamB?.name})</button>
            <button onClick={() => handleScore('B', 2)} className="p-3 bg-accent rounded-2xl font-black text-xs hover:bg-orange-500 transition">+2 FG ({match.teamB?.name})</button>
            <button onClick={() => handleScore('B', 3)} className="p-3 bg-emerald-600 rounded-2xl font-black text-xs hover:bg-emerald-500 transition">+3 3PT ({match.teamB?.name})</button>
          </div>
        </div>
      )}

    </div>
  );
};

export default BasketballScoreboard;
