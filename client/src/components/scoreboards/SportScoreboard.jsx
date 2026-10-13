import React from 'react';
import CricketScoreboard from './CricketScoreboard';
import FootballScoreboard from './FootballScoreboard';
import KabaddiScoreboard from './KabaddiScoreboard';
import BasketballScoreboard from './BasketballScoreboard';
import RacketScoreboard from './RacketScoreboard';
import ChessScoreboard from './ChessScoreboard';
import GenericScoreboard from './GenericScoreboard';

const SportScoreboard = ({ match, isAdmin = false, onUpdateScore }) => {
  if (!match) return null;

  const sportName = (
    match.sport?.name || 
    match.tournament?.sport?.name || 
    match.tournament?.sport || 
    ''
  ).toLowerCase();

  if (sportName.includes('cricket')) {
    return <CricketScoreboard match={match} isAdmin={isAdmin} onUpdateScore={onUpdateScore} />;
  }

  if (sportName.includes('football') || sportName.includes('soccer')) {
    return <FootballScoreboard match={match} isAdmin={isAdmin} onUpdateScore={onUpdateScore} />;
  }

  if (sportName.includes('kabaddi')) {
    return <KabaddiScoreboard match={match} isAdmin={isAdmin} onUpdateScore={onUpdateScore} />;
  }

  if (sportName.includes('basketball')) {
    return <BasketballScoreboard match={match} isAdmin={isAdmin} onUpdateScore={onUpdateScore} />;
  }

  if (
    sportName.includes('tennis') || 
    sportName.includes('volleyball') || 
    sportName.includes('badminton') || 
    sportName.includes('table')
  ) {
    return <RacketScoreboard match={match} sportName={match.sport?.name || match.tournament?.sport?.name || 'Racket'} isAdmin={isAdmin} onUpdateScore={onUpdateScore} />;
  }

  if (sportName.includes('chess')) {
    return <ChessScoreboard match={match} isAdmin={isAdmin} onUpdateScore={onUpdateScore} />;
  }

  // Fallback to flexible generic scoreboard for hockey or any custom sport
  return <GenericScoreboard match={match} sportName={match.sport?.name || match.tournament?.sport?.name || 'Sports'} isAdmin={isAdmin} onUpdateScore={onUpdateScore} />;
};

export default SportScoreboard;
