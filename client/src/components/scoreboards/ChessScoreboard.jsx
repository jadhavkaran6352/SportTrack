import React from 'react';
import { FaChess, FaClock, FaCheckCircle, FaUndo } from 'react-icons/fa';

const ChessScoreboard = ({ match, isAdmin, onUpdateScore }) => {
  const data = match.scoringData || {};

  const whitePlayer = data.whitePlayer || match.teamA?.name || 'White';
  const blackPlayer = data.blackPlayer || match.teamB?.name || 'Black';
  const moveNumber = data.moveNumber || 32;
  const clockWhite = data.clockWhite || '08:42';
  const clockBlack = data.clockBlack || '06:21';
  const chessStatus = data.chessStatus || (match.status === 'Completed' ? 'Checkmate' : 'In Progress');

  const movesLog = data.movesLog || [
    '1. e4 e5', '2. Nf3 Nc6', '3. Bb5 a6', '4. Ba4 Nf6', '5. O-O Be7', '6. Re1 b5', '7. Bb3 d6'
  ];

  const handleAction = (statusType, winnerSide = null) => {
    if (!isAdmin) return;

    let winner = null;
    let newResultText = '';
    let matchStatus = 'Completed';

    if (winnerSide === 'white') {
      winner = match.teamA?._id;
      newResultText = `${whitePlayer} (White) won by ${statusType}`;
    } else if (winnerSide === 'black') {
      winner = match.teamB?._id;
      newResultText = `${blackPlayer} (Black) won by ${statusType}`;
    } else {
      newResultText = `Match Drawn (${statusType})`;
    }

    onUpdateScore({
      teamA: winnerSide === 'white' ? 1 : 0,
      teamB: winnerSide === 'black' ? 1 : 0,
      status: matchStatus,
      winner,
      resultText: newResultText,
      scoringData: {
        ...data,
        chessStatus: statusType,
        moveNumber,
        clockWhite,
        clockBlack,
      }
    });
  };

  const handleNextMove = () => {
    if (!isAdmin) return;
    onUpdateScore({
      scoringData: {
        ...data,
        moveNumber: moveNumber + 1,
      }
    });
  };

  return (
    <div className="space-y-6">
      
      {/* CHESS HERO BANNER */}
      <div className="bg-gradient-to-br from-slate-900 via-stone-900 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-800 space-y-6">
        
        <div className="flex justify-between items-center border-b border-slate-800 pb-4 text-xs font-bold">
          <span className="bg-stone-500/20 text-stone-300 border border-stone-500/30 px-3 py-1 rounded-full uppercase tracking-wider text-[11px] flex items-center gap-1.5">
            <FaChess /> Move #{moveNumber}
          </span>
          <span className="text-amber-400 font-extrabold uppercase">
            Status: {chessStatus}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-6 text-center py-2">
          {/* White Player */}
          <div className="p-6 rounded-2xl bg-stone-100 text-slate-900 space-y-3 shadow-md">
            <span className="text-xs font-bold bg-slate-900 text-white px-3 py-1 rounded-full uppercase tracking-wider">
              ♔ White
            </span>
            <h3 className="text-xl font-extrabold">{whitePlayer}</h3>
            <div className="text-2xl font-black font-mono flex items-center justify-center gap-1.5 text-slate-800">
              <FaClock className="text-sm text-gray-500" /> {clockWhite}
            </div>
          </div>

          {/* Black Player */}
          <div className="p-6 rounded-2xl bg-slate-800 text-white border border-slate-700 space-y-3 shadow-md">
            <span className="text-xs font-bold bg-white text-slate-900 px-3 py-1 rounded-full uppercase tracking-wider">
              ♚ Black
            </span>
            <h3 className="text-xl font-extrabold">{blackPlayer}</h3>
            <div className="text-2xl font-black font-mono flex items-center justify-center gap-1.5 text-stone-300">
              <FaClock className="text-sm text-gray-400" /> {clockBlack}
            </div>
          </div>
        </div>

      </div>

      {/* RECENT MOVES NOTATION */}
      <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm space-y-3">
        <h4 className="font-extrabold text-sm text-dark">♟️ Recent Moves Notation</h4>
        <div className="flex flex-wrap gap-2">
          {movesLog.map((m, i) => (
            <span key={i} className="px-3 py-1.5 bg-slate-50 border border-gray-100 rounded-xl text-xs font-mono font-bold text-dark">
              {m}
            </span>
          ))}
        </div>
      </div>

      {/* ADMIN CONTROLS */}
      {isAdmin && (
        <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl space-y-4 border border-slate-800">
          <h4 className="font-extrabold text-base text-white">⚡ Chess Match Controls</h4>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <button onClick={handleNextMove} className="p-3 bg-slate-800 rounded-2xl font-black text-xs hover:bg-slate-700 border border-slate-700 transition">
              +1 Move ({moveNumber + 1})
            </button>
            <button onClick={() => handleAction('Checkmate', 'white')} className="p-3 bg-emerald-600 rounded-2xl font-black text-xs hover:bg-emerald-500 transition">
              ♔ White Checkmate
            </button>
            <button onClick={() => handleAction('Checkmate', 'black')} className="p-3 bg-emerald-600 rounded-2xl font-black text-xs hover:bg-emerald-500 transition">
              ♚ Black Checkmate
            </button>
            <button onClick={() => handleAction('Draw', null)} className="p-3 bg-amber-600 rounded-2xl font-black text-xs hover:bg-amber-500 transition">
              🤝 Declare Draw
            </button>
          </div>
        </div>
      )}

    </div>
  );
};

export default ChessScoreboard;
