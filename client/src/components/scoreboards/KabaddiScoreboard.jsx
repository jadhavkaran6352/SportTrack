import React from 'react';
import { FaUndo, FaClock, FaFire, FaShieldAlt } from 'react-icons/fa';

const KabaddiScoreboard = ({ match, isAdmin, onUpdateScore }) => {
  const data = match.scoringData || {};

  const scoreA = match.score?.teamA || 0;
  const scoreB = match.score?.teamB || 0;

  const half = data.half || '1st Half';
  const matchTime = data.matchTime || '20:00';

  const raidA = data.raidA || Math.floor(scoreA * 0.6);
  const raidB = data.raidB || Math.floor(scoreB * 0.6);
  const tackleA = data.tackleA || Math.floor(scoreA * 0.3);
  const tackleB = data.tackleB || Math.floor(scoreB * 0.3);
  const allOutA = data.allOutA || 0;
  const allOutB = data.allOutB || 0;

  const handlePoint = (teamSide, type, pts = 1) => {
    if (!isAdmin) return;

    let newScoreA = scoreA;
    let newScoreB = scoreB;
    let newRaidA = raidA;
    let newRaidB = raidB;
    let newTackleA = tackleA;
    let newTackleB = tackleB;
    let newAllOutA = allOutA;
    let newAllOutB = allOutB;

    if (teamSide === 'A') {
      newScoreA += pts;
      if (type === 'raid') newRaidA += pts;
      if (type === 'tackle') newTackleA += pts;
      if (type === 'allout') newAllOutA += 1;
    } else {
      newScoreB += pts;
      if (type === 'raid') newRaidB += pts;
      if (type === 'tackle') newTackleB += pts;
      if (type === 'allout') newAllOutB += 1;
    }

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
      status: match.status === 'Upcoming' ? 'Live' : match.status,
      winner,
      resultText: newResultText,
      scoringData: {
        ...data,
        half,
        matchTime,
        raidA: newRaidA,
        raidB: newRaidB,
        tackleA: newTackleA,
        tackleB: newTackleB,
        allOutA: newAllOutA,
        allOutB: newAllOutB,
      }
    });
  };

  const handleUndo = () => {
    if (!isAdmin) return;
    onUpdateScore({
      teamA: Math.max(0, scoreA - 1),
      teamB: scoreB,
    });
  };

  return (
    <div className="space-y-6">
      
      {/* KABADDI SCORE HEADER */}
      <div className="bg-gradient-to-br from-slate-900 via-amber-950 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-800 space-y-6">
        
        <div className="flex justify-between items-center border-b border-slate-800 pb-4 text-xs font-bold">
          <span className="bg-amber-500/20 text-amber-300 border border-amber-500/30 px-3 py-1 rounded-full uppercase tracking-wider text-[11px]">
            🤼 {half}
          </span>
          <span className="text-slate-300 flex items-center gap-1">
            <FaClock className="text-slate-400" /> {matchTime}
          </span>
        </div>

        {/* Big Kabaddi Points Display */}
        <div className="grid grid-cols-3 items-center text-center gap-4 py-2">
          <div className="space-y-2">
            <span className="text-4xl p-3 bg-white/10 rounded-2xl inline-block shadow-sm">
              {match.teamA?.logo || '🛡️'}
            </span>
            <h3 className="font-black text-base sm:text-xl text-white">{match.teamA?.name}</h3>
          </div>

          <div className="space-y-1">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest block">POINTS</span>
            <div className="px-6 py-2 rounded-2xl bg-white text-slate-900 font-black text-4xl sm:text-6xl shadow-2xl tracking-tight inline-block">
              {scoreA} - {scoreB}
            </div>
            <p className="text-[11px] text-amber-400 font-bold mt-1">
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

      {/* RAID & TACKLE STATS BREAKDOWN */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm text-center space-y-1">
          <span className="text-xs font-bold text-gray-500 uppercase">Raid Points</span>
          <div className="flex justify-around items-center font-black text-xl py-1">
            <span className="text-primary">{raidA}</span>
            <span className="text-gray-300 text-sm">vs</span>
            <span className="text-accent">{raidB}</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm text-center space-y-1">
          <span className="text-xs font-bold text-gray-500 uppercase">Tackle Points</span>
          <div className="flex justify-around items-center font-black text-xl py-1">
            <span className="text-primary">{tackleA}</span>
            <span className="text-gray-300 text-sm">vs</span>
            <span className="text-accent">{tackleB}</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm text-center space-y-1">
          <span className="text-xs font-bold text-gray-500 uppercase">All-Outs Inflicted</span>
          <div className="flex justify-around items-center font-black text-xl py-1">
            <span className="text-primary">{allOutA}</span>
            <span className="text-gray-300 text-sm">vs</span>
            <span className="text-accent">{allOutB}</span>
          </div>
        </div>

      </div>

      {/* ADMIN KABADDI CONTROLS */}
      {isAdmin && (
        <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl space-y-4 border border-slate-800">
          <div className="flex justify-between items-center border-b border-slate-800 pb-3">
            <h4 className="font-extrabold text-base text-white">⚡ Kabaddi Scoring Actions</h4>
            <button
              onClick={handleUndo}
              className="bg-slate-800 hover:bg-slate-700 text-amber-400 text-xs font-bold px-3 py-1.5 rounded-xl border border-slate-700 flex items-center gap-1.5"
            >
              <FaUndo /> <span>Undo</span>
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
            <button
              onClick={() => handlePoint('A', 'raid', 1)}
              className="p-3 rounded-2xl bg-primary hover:bg-blue-800 text-white font-black text-xs transition"
            >
              +1 Raid ({match.teamA?.name})
            </button>
            <button
              onClick={() => handlePoint('B', 'raid', 1)}
              className="p-3 rounded-2xl bg-accent hover:bg-orange-600 text-white font-black text-xs transition"
            >
              +1 Raid ({match.teamB?.name})
            </button>
            <button
              onClick={() => handlePoint('A', 'tackle', 1)}
              className="p-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs transition"
            >
              +1 Tackle ({match.teamA?.name})
            </button>
            <button
              onClick={() => handlePoint('B', 'tackle', 1)}
              className="p-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs transition"
            >
              +1 Tackle ({match.teamB?.name})
            </button>
            <button
              onClick={() => handlePoint('A', 'allout', 2)}
              className="p-3 rounded-2xl bg-purple-600 hover:bg-purple-500 text-white font-black text-xs transition"
            >
              +2 All-Out ({match.teamA?.name})
            </button>
            <button
              onClick={() => handlePoint('B', 'allout', 2)}
              className="p-3 rounded-2xl bg-purple-600 hover:bg-purple-500 text-white font-black text-xs transition"
            >
              +2 All-Out ({match.teamB?.name})
            </button>
          </div>
        </div>
      )}

    </div>
  );
};

export default KabaddiScoreboard;
