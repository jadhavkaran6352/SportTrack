const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Sport = require('../models/Sport');
const Tournament = require('../models/Tournament');
const Team = require('../models/Team');
const Player = require('../models/Player');
const Match = require('../models/Match');
const Result = require('../models/Result');
const User = require('../models/User');

dotenv.config();

const seedCricketData = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/sporttrack';
    await mongoose.connect(mongoUri);
    console.log('MongoDB connected for Cricket seed...');

    // Clear existing collections
    await Sport.deleteMany({});
    await Tournament.deleteMany({});
    await Team.deleteMany({});
    await Player.deleteMany({});
    await Match.deleteMany({});
    await Result.deleteMany({});

    // 1. Create Cricket Sport
    const cricketSport = await Sport.create({
      name: 'Cricket',
      description: 'T20, One Day, and Limited Overs Cricket Tournaments with Live Ball-by-Ball Scorecards.',
      rules: 'Standard ICC / BCCI T20 rules. 6 legal balls per over. 3 points for a win, 1 point for a tie/no result.',
      status: 'Active',
      image: '🏏',
    });

    console.log('Created Cricket sport category');

    // 2. Create Cricket Tournaments
    const t20League = await Tournament.create({
      name: 'College Premier Cricket League 2026',
      sport: cricketSport._id,
      description: 'The premier inter-college 20-over T20 cricket tournament featuring the top college cricket teams.',
      startDate: new Date('2026-09-10'),
      endDate: new Date('2026-09-28'),
      venue: 'DYPCET International Cricket Ground, Kolhapur',
      format: 'League',
      maxTeams: 8,
      status: 'Ongoing',
      image: 'https://images.unsplash.com/photo-1531415074968-036ba1b575da?w=800&auto=format&fit=crop&q=60',
    });

    const stateChampionship = await Tournament.create({
      name: 'State Level Cricket Trophy',
      sport: cricketSport._id,
      description: 'Annual state-wide cricket championship with round robin group stages and knockout playoffs.',
      startDate: new Date('2026-10-05'),
      endDate: new Date('2026-10-25'),
      venue: 'Gymkhana Cricket Stadium, Pune',
      format: 'Round Robin',
      maxTeams: 6,
      status: 'Upcoming',
      image: 'https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?w=800&auto=format&fit=crop&q=60',
    });

    const knockoutCup = await Tournament.create({
      name: 'Super-10 Inter-Department Cricket Cup',
      sport: cricketSport._id,
      description: 'Fast-paced 10-over knockout cricket tournament for department teams.',
      startDate: new Date('2026-08-15'),
      endDate: new Date('2026-08-25'),
      venue: 'University Sports Complex, Kolhapur',
      format: 'Knockout',
      maxTeams: 4,
      status: 'Completed',
      image: 'https://images.unsplash.com/photo-1587280501635-68a0e82cd5ff?w=800&auto=format&fit=crop&q=60',
    });

    console.log('Created Cricket Tournaments');

    // 3. Create Cricket Teams
    const teamsData = [
      { name: 'Kolhapur Warriors', captain: 'Rahul Patil', coach: 'Coach Deshmukh', contact: 'warriors@sporttrack.com', tournament: t20League._id, logo: '🏏' },
      { name: 'Mumbai Strikers', captain: 'Rohit Sharma', coach: 'Coach Kumble', contact: 'strikers@sporttrack.com', tournament: t20League._id, logo: '⚡' },
      { name: 'Pune Challengers', captain: 'Ajinkya Rahane', coach: 'Coach Dravid', contact: 'challengers@sporttrack.com', tournament: t20League._id, logo: '🦁' },
      { name: 'Titans Cricket Club', captain: 'Hardik Pandya', coach: 'Coach Nehra', contact: 'titans@sporttrack.com', tournament: t20League._id, logo: '🔥' },
    ];

    const createdTeams = await Team.insertMany(teamsData);
    console.log(`Created ${createdTeams.length} Cricket Teams`);

    // 4. Create Cricket Players
    const playersData = [
      // Kolhapur Warriors
      { name: 'Rahul Patil', jerseyNumber: 7, position: 'Top-order Batsman (Captain)', team: createdTeams[0]._id, tournament: t20League._id, age: 22, statistics: { matchesPlayed: 8, runs: 285, wins: 6, performance: 'Outstanding' } },
      { name: 'Sameer Shinde', jerseyNumber: 18, position: 'Opening Batsman', team: createdTeams[0]._id, tournament: t20League._id, age: 21, statistics: { matchesPlayed: 8, runs: 210, wins: 6, performance: 'Consistent' } },
      { name: 'Amit Kulkarni', jerseyNumber: 10, position: 'Fast Bowler', team: createdTeams[0]._id, tournament: t20League._id, age: 23, statistics: { matchesPlayed: 8, runs: 45, wins: 6, performance: 'Strike Bowler' } },
      { name: 'Prasad Joshi', jerseyNumber: 99, position: 'Wicket-Keeper Batsman', team: createdTeams[0]._id, tournament: t20League._id, age: 22, statistics: { matchesPlayed: 8, runs: 160, wins: 6, performance: 'Agile Keeper' } },

      // Mumbai Strikers
      { name: 'Rohit Sharma', jerseyNumber: 45, position: 'Opening Batsman (Captain)', team: createdTeams[1]._id, tournament: t20League._id, age: 24, statistics: { matchesPlayed: 7, runs: 310, wins: 5, performance: 'Power Hitter' } },
      { name: 'Surya Yadav', jerseyNumber: 63, position: 'Middle-order Batsman', team: createdTeams[1]._id, tournament: t20League._id, age: 23, statistics: { matchesPlayed: 7, runs: 240, wins: 5, performance: '360 Batter' } },
      { name: 'Jasprit B', jerseyNumber: 93, position: 'Fast Bowler', team: createdTeams[1]._id, tournament: t20League._id, age: 23, statistics: { matchesPlayed: 7, runs: 20, wins: 5, performance: 'Death Over Specialist' } },
      { name: 'Ishan Kishan', jerseyNumber: 32, position: 'Wicket-Keeper Batsman', team: createdTeams[1]._id, tournament: t20League._id, age: 21, statistics: { matchesPlayed: 7, runs: 195, wins: 5, performance: 'Aggressive' } },

      // Pune Challengers
      { name: 'Ajinkya Rahane', jerseyNumber: 27, position: 'Top-order Batsman (Captain)', team: createdTeams[2]._id, tournament: t20League._id, age: 24, statistics: { matchesPlayed: 6, runs: 180, wins: 3, performance: 'Classical' } },
      { name: 'Ruturaj G', jerseyNumber: 31, position: 'Opening Batsman', team: createdTeams[2]._id, tournament: t20League._id, age: 22, statistics: { matchesPlayed: 6, runs: 220, wins: 3, performance: 'Solid Anchor' } },

      // Titans CC
      { name: 'Hardik Pandya', jerseyNumber: 33, position: 'All-Rounder (Captain)', team: createdTeams[3]._id, tournament: t20League._id, age: 23, statistics: { matchesPlayed: 6, runs: 175, wins: 3, performance: 'All-Rounder' } },
      { name: 'Shubman Gill', jerseyNumber: 77, position: 'Opening Batsman', team: createdTeams[3]._id, tournament: t20League._id, age: 21, statistics: { matchesPlayed: 6, runs: 260, wins: 3, performance: 'Class Batsman' } },
    ];

    const createdPlayers = await Player.insertMany(playersData);
    console.log(`Created ${createdPlayers.length} Cricket Athletes`);

    // Link players to their teams
    for (const player of createdPlayers) {
      await Team.findByIdAndUpdate(player.team, {
        $addToSet: { players: player._id }
      });
    }

    // 5. Create Realistic Cricket Matches
    
    // Match 1: LIVE CHASE MATCH (Kolhapur Warriors vs Mumbai Strikers)
    // Mumbai Strikers scored 180/6 in 20.0 overs.
    // Kolhapur Warriors is chasing: 142/4 in 17.3 overs (Need 39 runs from 15 balls).
    const liveMatch = await Match.create({
      tournament: t20League._id,
      sport: cricketSport._id,
      teamA: createdTeams[1]._id, // Mumbai Strikers (batted 1st)
      teamB: createdTeams[0]._id, // Kolhapur Warriors (chasing)
      date: new Date(),
      time: '02:00 PM',
      venue: 'Main Pitch, DYPCET Cricket Ground',
      matchType: 'T20 League Match',
      status: 'Live',
      score: { teamA: 180, teamB: 142 },
      resultText: 'Kolhapur Warriors need 39 runs from 15 balls',
      scoringData: {
        totalOvers: 20,
        currentInnings: 2,
        target: 181,
        innings1: {
          team: 'Mumbai Strikers',
          runs: 180,
          wickets: 6,
          legalBalls: 120,
          extras: 12,
          ballsHistory: [],
        },
        innings2: {
          team: 'Kolhapur Warriors',
          runs: 142,
          wickets: 4,
          legalBalls: 105, // 17.3 overs (17*6 + 3 = 105 balls)
          extras: 8,
          batsmen: [
            { name: 'Rahul Patil', runs: 64, balls: 42, fours: 6, sixes: 2, isStriker: true },
            { name: 'Prasad Joshi', runs: 28, balls: 19, fours: 3, sixes: 1, isStriker: false },
          ],
          bowlers: [
            { name: 'Jasprit B', overs: '3.3', maidens: 0, runs: 26, wickets: 2 },
          ],
          ballsHistory: [
            { tag: '1', runs: 1, type: 'run' },
            { tag: '4', runs: 4, type: 'run' },
            { tag: '0', runs: 0, type: 'dot' },
            { tag: 'W', runs: 0, type: 'wicket' },
            { tag: '6', runs: 6, type: 'run' },
            { tag: '1', runs: 1, type: 'run' },
          ],
        },
      },
    });

    // Match 2: Completed Match (Pune Challengers vs Titans CC)
    const match2 = await Match.create({
      tournament: t20League._id,
      sport: cricketSport._id,
      teamA: createdTeams[2]._id, // Pune Challengers
      teamB: createdTeams[3]._id, // Titans CC
      date: new Date('2026-09-12'),
      time: '10:00 AM',
      venue: 'Main Pitch, DYPCET Cricket Ground',
      matchType: 'T20 League Match',
      status: 'Completed',
      score: { teamA: 165, teamB: 166 },
      winner: createdTeams[3]._id,
      resultText: 'Titans Cricket Club won by 5 wickets',
      scoringData: {
        totalOvers: 20,
        currentInnings: 2,
        target: 166,
        innings1: { team: 'Pune Challengers', runs: 165, wickets: 7, legalBalls: 120 },
        innings2: { team: 'Titans Cricket Club', runs: 166, wickets: 5, legalBalls: 116 },
      },
    });

    // Record Result for Match 2
    await Result.create({
      match: match2._id,
      tournament: t20League._id,
      winner: createdTeams[3]._id,
      score: { teamA: 165, teamB: 166 },
      resultDate: new Date('2026-09-12'),
    });

    // Match 3: Upcoming Fixture (Kolhapur Warriors vs Titans CC)
    await Match.create({
      tournament: t20League._id,
      sport: cricketSport._id,
      teamA: createdTeams[0]._id,
      teamB: createdTeams[3]._id,
      date: new Date('2026-09-24'),
      time: '02:30 PM',
      venue: 'Main Pitch, DYPCET Cricket Ground',
      matchType: 'T20 Semi-Final 1',
      status: 'Upcoming',
      score: { teamA: 0, teamB: 0 },
      scoringData: { totalOvers: 20, currentInnings: 1 },
    });

    console.log('Created realistic Cricket Matches and Score records');
    console.log('✅ Cricket Seed Complete!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding cricket data:', error);
    process.exit(1);
  }
};

seedCricketData();
