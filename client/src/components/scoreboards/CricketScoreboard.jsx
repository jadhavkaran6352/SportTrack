import React, { useState } from 'react';
import { FaPlay, FaUndo, FaCheckCircle, FaExchangeAlt, FaFire } from 'react-icons/fa';

// Helper: Format overs from legal balls (e.g. 105 legal balls -> "17.3")
export const formatOvers = (legalBalls = 0) => {
  const overs = Math.floor(legalBalls / 6);
  const balls = legalBalls % 6;
  return `${overs}.${balls}`;
};

// Helper: Calculate total balls from overs float/string or legal balls
export const calculateLegalBalls = (oversStr) => {
  if (!oversStr && oversStr !== 0) return 0;
  const parts = String(oversStr).split('.');
  const overs = parseInt(parts[0], 10) || 0;
  const balls = parseInt(parts[1], 10) || 0;
  return (overs * 6) + balls;
};

const CricketScoreboard = ({ match, isAdmin, onUpdateScore }) => {
  const data = match.scoringData || {};
  
  // Default values
  const totalOvers = data.totalOvers || 20;
  const currentInnings = data.currentInnings || 1; // 1 or 2
  
  // Innings 1 data
  const inn1 = data.innings1 || {
    team: match.teamA?.name,
    teamId: match.teamA?._id,
    runs: match.score?.teamA || 0,
    wickets: 0,
    legalBalls: 0,
    extras: 0,
    batsmen: [],
    bowlers: [],
    ballsHistory: [],
  };

  // Innings 2 data
  const inn2 = data.innings2 || {
    team: match.teamB?.name,
    teamId: match.teamB?._id,
    runs: match.score?.teamB || 0,
    wickets: 0,
    legalBalls: 0,
    extras: 0,
    batsmen: [],
    bowlers: [],
    ballsHistory: [],
  };

  const currentInn = currentInnings === 1 ? inn1 : inn2;
  const currentOvers = formatOvers(currentInn.legalBalls || 0);

  // Chase calculations for 2nd innings
  const target = currentInnings === 2 ? (inn1.runs + 1) : (data.target || null);
  const runsRequired = target ? Math.max(0, target - inn2.runs) : null;
  const totalBalls = totalOvers * 6;
  const ballsRemaining = target ? Math.max(0, totalBalls - (inn2.legalBalls || 0)) : null;

  // Run Rates
  const currentTotalLegal = currentInn.legalBalls || 0;
  const crr = currentTotalLegal > 0 ? ((currentInn.runs / (currentTotalLegal / 6)).toFixed(2)) : '0.00';
  const rrr = (runsRequired !== null && ballsRemaining > 0) 
    ? ((runsRequired / (ballsRemaining / 6)).toFixed(2)) 
    : (runsRequired === 0 ? '0.00' : 'N/A');

  // Active Batsmen & Bowler
  const striker = currentInn.batsmen?.[0] || { name: `${currentInn.team} Batsman 1`, runs: currentInn.runs > 0 ? Math.floor(currentInn.runs * 0.6) : 0, balls: currentTotalLegal > 0 ? Math.floor(currentTotalLegal * 0.6) : 0, fours: 3, sixes: 1, isStriker: true };
  const nonStriker = currentInn.batsmen?.[1] || { name: `${currentInn.team} Batsman 2`, runs: currentInn.runs > 0 ? Math.floor(currentInn.runs * 0.3) : 0, balls: currentTotalLegal > 0 ? Math.floor(currentTotalLegal * 0.4) : 0, fours: 1, sixes: 0, isStriker: false };
  const currentBowler = currentInn.bowlers?.[0] || { name: `${currentInnings === 1 ? match.teamB?.name : match.teamA?.name} Bowler`, overs: (currentTotalLegal / 18).toFixed(1), maidens: 0, runs: Math.floor(currentInn.runs * 0.5), wickets: currentInn.wickets };

  // Calculate Strike Rates
  const strikerSR = striker.balls > 0 ? ((striker.runs / striker.balls) * 100).toFixed(1) : '0.0';
  const nonStrikerSR = nonStriker.balls > 0 ? ((nonStriker.runs / nonStriker.balls) * 100).toFixed(1) : '0.0';
  
  // Calculate Bowler Economy
  const bowlerLegal = calculateLegalBalls(currentBowler.overs);
  const bowlerEcon = bowlerLegal > 0 ? (currentBowler.runs / (bowlerLegal / 6)).toFixed(2) : '0.00';

  // Handle Admin Ball Actions
  const handleBallAction = (actionType, extraRuns = 0) => {
    if (!isAdmin) return;

    let updatedRuns = currentInn.runs;
    let updatedWickets = currentInn.wickets;
    let updatedLegal = currentInn.legalBalls || 0;
    let updatedExtras = currentInn.extras || 0;
    let ballTag = '';

    const newHistory = [...(currentInn.ballsHistory || [])];

    switch (actionType) {
      case 'dot':
        updatedLegal += 1;
        ballTag = '0';
        break;
      case 'run':
        updatedRuns += extraRuns;
        updatedLegal += 1;
        ballTag = `${extraRuns}`;
        break;
      case 'wicket':
        updatedWickets = Math.min(10, updatedWickets + 1);
        updatedLegal += 1;
        ballTag = 'W';
        break;
      case 'wide':
        updatedRuns += 1 + extraRuns;
        updatedExtras += 1 + extraRuns;
        ballTag = extraRuns > 0 ? `${1 + extraRuns}wd` : 'wd';
        break;
      case 'noball':
        updatedRuns += 1 + extraRuns;
        updatedExtras += 1 + extraRuns;
        ballTag = extraRuns > 0 ? `${1 + extraRuns}nb` : 'nb';
        break;
      case 'bye':
      case 'legbye':
        updatedRuns += extraRuns;
        updatedExtras += extraRuns;
        updatedLegal += 1;
        ballTag = `${extraRuns}b`;
        break;
      default:
        break;
    }

    newHistory.push({ tag: ballTag, runs: extraRuns, type: actionType });

    // Update Innings
    const updatedCurrentInn = {
      ...currentInn,
      runs: updatedRuns,
      wickets: updatedWickets,
      legalBalls: updatedLegal,
      extras: updatedExtras,
      ballsHistory: newHistory.slice(-24), // keep last 24 balls
    };

    const newScoringData = {
      ...data,
      totalOvers,
      currentInnings,
      innings1: currentInnings === 1 ? updatedCurrentInn : inn1,
      innings2: currentInnings === 2 ? updatedCurrentInn : inn2,
      target: currentInnings === 2 ? target : (updatedRuns + 1),
    };

    const scoreA = currentInnings === 1 ? updatedRuns : inn1.runs;
    const scoreB = currentInnings === 2 ? updatedRuns : inn2.runs;

    // Check if match won
    let winner = match.winner;
    let status = match.status;
    let resultText = match.resultText;

    if (currentInnings === 2) {
      if (updatedRuns >= target) {
        winner = match.teamB?._id;
        status = 'Completed';
        const wicketsLeft = 10 - updatedWickets;
        resultText = `${match.teamB?.name} won by ${wicketsLeft} wicket${wicketsLeft > 1 ? 's' : ''}`;
      } else if (updatedLegal >= totalBalls || updatedWickets >= 10) {
        if (updatedRuns === inn1.runs) {
          status = 'Completed';
          resultText = 'Match Tied';
        } else if (updatedRuns < inn1.runs) {
          winner = match.teamA?._id;
          status = 'Completed';
          const runMargin = inn1.runs - updatedRuns;
          resultText = `${match.teamA?.name} won by ${runMargin} run${runMargin > 1 ? 's' : ''}`;
        }
      }
    }

    onUpdateScore({
      teamA: scoreA,
      teamB: scoreB,
      status: status || 'Live',
      winner,
      scoringData: newScoringData,
      resultText,
    });
  };

  const handleUndo = () => {
    if (!isAdmin || !currentInn.ballsHistory || currentInn.ballsHistory.length === 0) return;
    const history = [...currentInn.ballsHistory];
    const last = history.pop();

    let updatedRuns = currentInn.runs;
    let updatedWickets = currentInn.wickets;
    let updatedLegal = currentInn.legalBalls || 0;
    let updatedExtras = currentInn.extras || 0;

    if (last.type === 'run') {
      updatedRuns -= last.runs;
      updatedLegal -= 1;
    } else if (last.type === 'dot') {
      updatedLegal -= 1;
    } else if (last.type === 'wicket') {
      updatedWickets = Math.max(0, updatedWickets - 1);
      updatedLegal -= 1;
    } else if (last.type === 'wide' || last.type === 'noball') {
      updatedRuns -= (1 + (last.runs || 0));
      updatedExtras -= (1 + (last.runs || 0));
    }

    const updatedCurrentInn = {
      ...currentInn,
      runs: Math.max(0, updatedRuns),
      wickets: Math.max(0, updatedWickets),
      legalBalls: Math.max(0, updatedLegal),
      extras: Math.max(0, updatedExtras),
      ballsHistory: history,
    };

    const newScoringData = {
      ...data,
      innings1: currentInnings === 1 ? updatedCurrentInn : inn1,
      innings2: currentInnings === 2 ? updatedCurrentInn : inn2,
    };

    onUpdateScore({
      teamA: currentInnings === 1 ? updatedCurrentInn.runs : inn1.runs,
      teamB: currentInnings === 2 ? updatedCurrentInn.runs : inn2.runs,
      scoringData: newScoringData,
    });
  };

  const handleSwitchInnings = () => {
    if (!isAdmin) return;
    const nextInn = currentInnings === 1 ? 2 : 1;
    const newScoringData = {
      ...data,
      currentInnings: nextInn,
      target: currentInnings === 1 ? (inn1.runs + 1) : data.target,
    };
    onUpdateScore({
      scoringData: newScoringData,
      status: 'Live',
    });
  };

  return (
    <div className="space-y-6">
      
      {/* 1. CRICKET PRIMARY SCORE HEADER */}
      <div className="bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-800 space-y-6">
        
        {/* Innings Switcher & Info Bar */}
        <div className="flex flex-wrap justify-between items-center gap-2 border-b border-slate-800 pb-4 text-xs font-bold">
          <div className="flex items-center gap-2">
            <span className="bg-accent/20 text-accent border border-accent/30 px-3 py-1 rounded-full uppercase tracking-wider text-[11px]">
              🏏 Innings {currentInnings} of 2
            </span>
            <span className="text-slate-300">
              Batting: <strong className="text-white">{currentInnings === 1 ? match.teamA?.name : match.teamB?.name}</strong>
            </span>
          </div>

          <div className="flex items-center gap-4 text-slate-300">
            <span>CRR: <strong className="text-white">{crr}</strong></span>
            {target && <span>RRR: <strong className="text-accent">{rrr}</strong></span>}
          </div>
        </div>

        {/* Big Live Scores Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-2">
          
          {/* Main Score & Wickets */}
          <div className="p-4 bg-slate-800/60 rounded-2xl border border-slate-700/60 text-center space-y-1">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">SCORE</span>
            <div className="text-4xl sm:text-5xl font-black text-white">
              {currentInn.runs} <span className="text-accent text-3xl font-bold">/ {currentInn.wickets}</span>
            </div>
            <p className="text-[10px] text-slate-400">{currentInnings === 1 ? match.teamA?.name : match.teamB?.name}</p>
          </div>

          {/* Overs */}
          <div className="p-4 bg-slate-800/60 rounded-2xl border border-slate-700/60 text-center space-y-1">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">OVERS</span>
            <div className="text-3xl sm:text-4xl font-black text-white">
              {currentOvers} <span className="text-slate-400 text-xl font-normal">/ {totalOvers}</span>
            </div>
            <p className="text-[10px] text-emerald-400 font-semibold">{totalBalls - currentTotalLegal} Balls Left</p>
          </div>

          {/* Target Score */}
          <div className="p-4 bg-slate-800/60 rounded-2xl border border-slate-700/60 text-center space-y-1">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">TARGET</span>
            <div className="text-3xl sm:text-4xl font-black text-amber-400">
              {target || '—'}
            </div>
            <p className="text-[10px] text-slate-400">{currentInnings === 1 ? 'Setting target' : `Chasing ${target}`}</p>
          </div>

          {/* Runs Required to Win */}
          <div className="p-4 bg-slate-800/60 rounded-2xl border border-slate-700/60 text-center space-y-1">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">TO WIN</span>
            <div className="text-2xl sm:text-3xl font-black text-emerald-400">
              {runsRequired !== null ? `${runsRequired} RUNS` : `${totalOvers} Ovs Match`}
            </div>
            <p className="text-[10px] text-slate-300 font-semibold">
              {runsRequired !== null ? `From ${ballsRemaining} balls` : '1st Innings in progress'}
            </p>
          </div>

        </div>

        {/* Chase Banner Announcement */}
        {runsRequired !== null && (
          <div className="p-3.5 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-bold text-center flex items-center justify-center gap-2">
            <FaFire className="text-accent" />
            <span>
              {match.teamB?.name} need <strong>{runsRequired} runs</strong> from <strong>{ballsRemaining} balls</strong> to win (RRR: {rrr})
            </span>
          </div>
        )}

        {/* Recent Balls Stream Ticker */}
        <div className="space-y-1.5 pt-2 border-t border-slate-800">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Recent Deliveries</span>
          <div className="flex items-center gap-2 overflow-x-auto pb-1 custom-scrollbar">
            {(!currentInn.ballsHistory || currentInn.ballsHistory.length === 0) ? (
              <span className="text-xs text-slate-500 italic">No balls recorded in this innings yet.</span>
            ) : (
              currentInn.ballsHistory.map((b, i) => (
                <span
                  key={i}
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-extrabold flex-shrink-0 shadow-sm ${
                    b.tag === 'W' 
                      ? 'bg-rose-600 text-white animate-pulse' 
                      : b.tag === '6' 
                      ? 'bg-purple-600 text-white' 
                      : b.tag === '4' 
                      ? 'bg-blue-600 text-white' 
                      : b.tag === '0' 
                      ? 'bg-slate-700 text-slate-300' 
                      : 'bg-emerald-600 text-white'
                  }`}
                >
                  {b.tag}
                </span>
              ))
            )}
          </div>
        </div>

      </div>

      {/* 2. LIVE BATSMEN & BOWLER TABLES */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Batsmen Scorecard Table */}
        <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm space-y-4">
          <h4 className="font-extrabold text-sm text-dark flex items-center justify-between">
            <span>🏏 Current Batsmen</span>
            <span className="text-xs text-gray-400 font-normal">{currentInn.team}</span>
          </h4>

          <div className="overflow-x-auto">
            <table className="min-w-full text-xs text-left">
              <thead className="bg-slate-50 text-slate-500 uppercase font-bold border-b border-gray-100">
                <tr>
                  <th className="py-2.5 px-3">Batsman</th>
                  <th className="py-2.5 px-2 text-center">R</th>
                  <th className="py-2.5 px-2 text-center">B</th>
                  <th className="py-2.5 px-2 text-center">4s</th>
                  <th className="py-2.5 px-2 text-center">6s</th>
                  <th className="py-2.5 px-3 text-right">SR</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 font-medium text-dark">
                <tr className="hover:bg-slate-50">
                  <td className="py-3 px-3 font-bold flex items-center gap-1.5">
                    <span>{striker.name}</span>
                    <span className="text-accent text-[10px]">★</span>
                  </td>
                  <td className="py-3 px-2 text-center font-extrabold text-primary">{striker.runs}</td>
                  <td className="py-3 px-2 text-center text-gray-500">{striker.balls}</td>
                  <td className="py-3 px-2 text-center">{striker.fours}</td>
                  <td className="py-3 px-2 text-center">{striker.sixes}</td>
                  <td className="py-3 px-3 text-right font-bold">{strikerSR}</td>
                </tr>
                <tr className="hover:bg-slate-50">
                  <td className="py-3 px-3 font-bold">{nonStriker.name}</td>
                  <td className="py-3 px-2 text-center font-extrabold text-primary">{nonStriker.runs}</td>
                  <td className="py-3 px-2 text-center text-gray-500">{nonStriker.balls}</td>
                  <td className="py-3 px-2 text-center">{nonStriker.fours}</td>
                  <td className="py-3 px-2 text-center">{nonStriker.sixes}</td>
                  <td className="py-3 px-3 text-right font-bold">{nonStrikerSR}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Bowler Scorecard Table */}
        <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm space-y-4">
          <h4 className="font-extrabold text-sm text-dark flex items-center justify-between">
            <span>🎯 Current Bowler</span>
            <span className="text-xs text-gray-400 font-normal">{currentInnings === 1 ? match.teamB?.name : match.teamA?.name}</span>
          </h4>

          <div className="overflow-x-auto">
            <table className="min-w-full text-xs text-left">
              <thead className="bg-slate-50 text-slate-500 uppercase font-bold border-b border-gray-100">
                <tr>
                  <th className="py-2.5 px-3">Bowler</th>
                  <th className="py-2.5 px-2 text-center">O</th>
                  <th className="py-2.5 px-2 text-center">M</th>
                  <th className="py-2.5 px-2 text-center">R</th>
                  <th className="py-2.5 px-2 text-center">W</th>
                  <th className="py-2.5 px-3 text-right">Econ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 font-medium text-dark">
                <tr className="hover:bg-slate-50">
                  <td className="py-3 px-3 font-bold">{currentBowler.name}</td>
                  <td className="py-3 px-2 text-center font-semibold">{currentBowler.overs}</td>
                  <td className="py-3 px-2 text-center text-gray-500">{currentBowler.maidens}</td>
                  <td className="py-3 px-2 text-center text-gray-700 font-bold">{currentBowler.runs}</td>
                  <td className="py-3 px-2 text-center font-extrabold text-rose-600">{currentBowler.wickets}</td>
                  <td className="py-3 px-3 text-right font-bold">{bowlerEcon}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

      </div>

      {/* 3. ADMIN LIVE CRICKET BALL-BY-BALL SCORING CONTROLS */}
      {isAdmin && (
        <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl space-y-5 border border-slate-800">
          <div className="flex flex-wrap justify-between items-center gap-2 border-b border-slate-800 pb-3">
            <div>
              <h4 className="font-extrabold text-base text-white flex items-center gap-2">
                <span>⚡ Cricket Scoring Controls</span>
                <span className="text-[10px] bg-accent text-white px-2 py-0.5 rounded-full font-bold uppercase">Admin Live</span>
              </h4>
              <p className="text-xs text-slate-400">Click any scoring event below to auto-calculate overs, runs, target, and strike rates</p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleUndo}
                className="bg-slate-800 hover:bg-slate-700 text-amber-400 text-xs font-bold px-3 py-2 rounded-xl transition flex items-center gap-1.5 border border-slate-700"
              >
                <FaUndo /> <span>Undo Ball</span>
              </button>
              <button
                onClick={handleSwitchInnings}
                className="bg-slate-800 hover:bg-slate-700 text-emerald-400 text-xs font-bold px-3 py-2 rounded-xl transition flex items-center gap-1.5 border border-slate-700"
              >
                <FaExchangeAlt /> <span>Switch Innings ({currentInnings === 1 ? 'Go to 2nd' : 'Go to 1st'})</span>
              </button>
            </div>
          </div>

          {/* Quick Ball Buttons */}
          <div className="grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-11 gap-2.5">
            <button
              onClick={() => handleBallAction('dot', 0)}
              className="p-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-black text-sm border border-slate-700 hover:scale-105 active:scale-95 transition"
            >
              0 Dot
            </button>
            <button
              onClick={() => handleBallAction('run', 1)}
              className="p-3 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-black text-sm hover:scale-105 active:scale-95 transition"
            >
              +1 Run
            </button>
            <button
              onClick={() => handleBallAction('run', 2)}
              className="p-3 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-black text-sm hover:scale-105 active:scale-95 transition"
            >
              +2 Runs
            </button>
            <button
              onClick={() => handleBallAction('run', 3)}
              className="p-3 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-black text-sm hover:scale-105 active:scale-95 transition"
            >
              +3 Runs
            </button>
            <button
              onClick={() => handleBallAction('run', 4)}
              className="p-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-sm hover:scale-105 active:scale-95 transition"
            >
              4 Four
            </button>
            <button
              onClick={() => handleBallAction('run', 6)}
              className="p-3 rounded-2xl bg-purple-600 hover:bg-purple-500 text-white font-black text-sm hover:scale-105 active:scale-95 transition"
            >
              6 Six
            </button>
            <button
              onClick={() => handleBallAction('wicket', 0)}
              className="p-3 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white font-black text-sm hover:scale-105 active:scale-95 transition shadow-md shadow-rose-600/30"
            >
              Wicket
            </button>
            <button
              onClick={() => handleBallAction('wide', 0)}
              className="p-3 rounded-2xl bg-amber-600 hover:bg-amber-500 text-white font-black text-xs hover:scale-105 active:scale-95 transition"
            >
              Wide
            </button>
            <button
              onClick={() => handleBallAction('noball', 0)}
              className="p-3 rounded-2xl bg-amber-600 hover:bg-amber-500 text-white font-black text-xs hover:scale-105 active:scale-95 transition"
            >
              No Ball
            </button>
            <button
              onClick={() => handleBallAction('bye', 1)}
              className="p-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-black text-xs hover:scale-105 active:scale-95 transition border border-slate-700"
            >
              Bye (+1)
            </button>
            <button
              onClick={() => handleBallAction('legbye', 1)}
              className="p-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-black text-xs hover:scale-105 active:scale-95 transition border border-slate-700"
            >
              Leg Bye (+1)
            </button>
          </div>
        </div>
      )}

    </div>
  );
};

export default CricketScoreboard;
