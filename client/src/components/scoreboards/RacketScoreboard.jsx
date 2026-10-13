import React from 'react';
import { FaUndo, FaTrophy } from 'react-icons/fa';

const RacketScoreboard = ({ match, sportName = 'Tennis', isAdmin, onUpdateScore }) => {
  const data = match.scoringData || {};
  const isTennis = sportName.toLowerCase().includes('tennis') && !sportName.toLowerCase().includes('table');
  const isVolleyball = sportName.toLowerCase().includes('volleyball');
  const isBadminton = sportName.toLowerCase().includes('badminton');
  const isTableTennis = sportName.toLowerCase().includes('table');

  const setsA = match.score?.teamA || 0;
  const setsB = match.score?.teamB || 0;

  const currentSetNum = data.currentSet || 1;
  const setScoreA = data.setScoreA || (isTennis ? 4 : 18);
  const setScoreB = data.setScoreB || (isTennis ? 3 : 16);

  const tennisPointsMap = ['0', '15', '30', '40', 'AD'];
  const tennisPtA = data.tennisPtA !== undefined ? data.tennisPtA : 2; // e.g. 30
  const tennisPtB = data.tennisPtB !== undefined ? data.tennisPtB : 1; // e.g. 15

  const setsList = data.setsList || [
    { set: 1, a: isTennis ? 6 : 25, b: isTennis ? 4 : 21 },
    { set: 2, a: isTennis ? 4 : 21, b: isTennis ? 6 : 25 },
    { set: 3, a: isTennis ? 6 : 25, b: isTennis ? 3 : 18 },
  ];

  const handlePoint = (teamSide) => {
    if (!isAdmin) return;

    let newSetScoreA = setScoreA;
    let newSetScoreB = setScoreB;
    let newSetsA = setsA;
    let newSetsB = setsB;

    if (teamSide === 'A') {
      newSetScoreA += 1;
    } else {
      newSetScoreB += 1;
    }

    onUpdateScore({
      teamA: newSetsA,
      teamB: newSetsB,
      scoringData: {
        ...data,
        setScoreA: newSetScoreA,
        setScoreB: newSetScoreB,
        currentSet: currentSetNum,
        setsList,
      }
    });
  };

  const handleWinSet = (teamSide) => {
    if (!isAdmin) return;
    let newSetsA = setsA;
    let newSetsB = setsB;
    if (teamSide === 'A') newSetsA += 1;
    if (teamSide === 'B') newSetsB += 1;

    const newSetsList = [...setsList, { set: currentSetNum, a: setScoreA, b: setScoreB }];

    let winner = match.winner;
    let resultText = match.resultText;
    if (newSetsA >= (isVolleyball ? 3 : 2)) {
      winner = match.teamA?._id;
      resultText = `${match.teamA?.name} won ${newSetsA} Sets to ${newSetsB}`;
    } else if (newSetsB >= (isVolleyball ? 3 : 2)) {
      winner = match.teamB?._id;
      resultText = `${match.teamB?.name} won ${newSetsB} Sets to ${newSetsA}`;
    }

    onUpdateScore({
      teamA: newSetsA,
      teamB: newSetsB,
      winner,
      resultText,
      scoringData: {
        ...data,
        currentSet: currentSetNum + 1,
        setScoreA: 0,
        setScoreB: 0,
        setsList: newSetsList,
      }
    });
  };

  return (
    <div className="space-y-6">
      
      {/* RACKET / SET SCORE HEADER */}
      <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-800 space-y-6">
        
        <div className="flex justify-between items-center border-b border-slate-800 pb-4 text-xs font-bold">
          <span className="bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 px-3 py-1 rounded-full uppercase tracking-wider text-[11px]">
            🎾 {isTennis ? `Set ${currentSetNum}` : isVolleyball ? `Set ${currentSetNum}` : `Game ${currentSetNum}`}
          </span>
          <span className="text-emerald-400 font-bold">
            Current Score: {setScoreA} - {setScoreB} {isTennis ? `(Pts: ${tennisPointsMap[tennisPtA] || '0'} - ${tennisPointsMap[tennisPtB] || '0'})` : ''}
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
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest block">
              {isVolleyball ? 'SETS' : isTennis ? 'SETS (GAMES)' : 'GAMES'}
            </span>
            <div className="px-6 py-2 rounded-2xl bg-white text-slate-900 font-black text-4xl sm:text-6xl shadow-2xl tracking-tight inline-block">
              {setsA} - {setsB}
            </div>
            <p className="text-xs text-indigo-300 font-bold mt-1">
              Current Game: <strong>{setScoreA} - {setScoreB}</strong>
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

      {/* SETS BREAKDOWN TABLE */}
      <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm space-y-4">
        <h4 className="font-extrabold text-sm text-dark">📋 Set-by-Set Score Breakdown</h4>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-100 text-sm text-center">
            <thead className="bg-slate-900 text-white text-xs uppercase">
              <tr>
                <th className="px-4 py-3 text-left">Player / Team</th>
                {setsList.map((s, idx) => (
                  <th key={idx} className="px-4 py-3">Set {s.set}</th>
                ))}
                <th className="px-4 py-3 font-extrabold text-accent">SETS WON</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 font-bold">
              <tr className="hover:bg-slate-50">
                <td className="px-4 py-3 text-left text-dark">{match.teamA?.name}</td>
                {setsList.map((s, idx) => (
                  <td key={idx} className="px-4 py-3 text-gray-700">{s.a}</td>
                ))}
                <td className="px-4 py-3 text-primary text-base font-black">{setsA}</td>
              </tr>
              <tr className="hover:bg-slate-50">
                <td className="px-4 py-3 text-left text-dark">{match.teamB?.name}</td>
                {setsList.map((s, idx) => (
                  <td key={idx} className="px-4 py-3 text-gray-700">{s.b}</td>
                ))}
                <td className="px-4 py-3 text-accent text-base font-black">{setsB}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* ADMIN CONTROLS */}
      {isAdmin && (
        <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl space-y-4 border border-slate-800">
          <h4 className="font-extrabold text-base text-white">⚡ Set & Point Actions</h4>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <button onClick={() => handlePoint('A')} className="p-3 bg-primary rounded-2xl font-black text-xs hover:bg-blue-800 transition">+1 Pt ({match.teamA?.name})</button>
            <button onClick={() => handlePoint('B')} className="p-3 bg-accent rounded-2xl font-black text-xs hover:bg-orange-600 transition">+1 Pt ({match.teamB?.name})</button>
            <button onClick={() => handleWinSet('A')} className="p-3 bg-emerald-600 rounded-2xl font-black text-xs hover:bg-emerald-500 transition">🏆 Win Set ({match.teamA?.name})</button>
            <button onClick={() => handleWinSet('B')} className="p-3 bg-emerald-600 rounded-2xl font-black text-xs hover:bg-emerald-500 transition">🏆 Win Set ({match.teamB?.name})</button>
          </div>
        </div>
      )}

    </div>
  );
};

export default RacketScoreboard;
