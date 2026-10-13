const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const morgan = require('morgan');
const connectDB = require('./config/db');

// Load env vars
dotenv.config();

// Connect to database
connectDB();

const app = express();

// Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Enable CORS
app.use(cors());

// Dev logging middleware
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/sports', require('./routes/sportRoutes'));
app.use('/api/tournaments', require('./routes/tournamentRoutes'));
app.use('/api/teams', require('./routes/teamRoutes'));
app.use('/api/players', require('./routes/playerRoutes'));
app.use('/api/matches', require('./routes/matchRoutes'));
app.use('/api/results', require('./routes/resultRoutes'));
app.use('/api/users', require('./routes/userRoutes'));

// Global stats endpoint for Admin Dashboard
app.get('/api/stats', async (req, res, next) => {
  try {
    const Sport = require('./models/Sport');
    const Tournament = require('./models/Tournament');
    const Team = require('./models/Team');
    const Player = require('./models/Player');
    const Match = require('./models/Match');
    const Result = require('./models/Result');

    const [
      totalSports,
      totalTournaments,
      totalTeams,
      totalPlayers,
      totalMatches,
      upcomingMatches,
      completedMatches,
      recentTournaments,
      recentResults,
    ] = await Promise.all([
      Sport.countDocuments(),
      Tournament.countDocuments(),
      Team.countDocuments(),
      Player.countDocuments(),
      Match.countDocuments(),
      Match.countDocuments({ status: 'Upcoming' }),
      Match.countDocuments({ status: 'Completed' }),
      Tournament.find().populate('sport', 'name').sort({ createdAt: -1 }).limit(5),
      Result.find().populate({ path: 'match', populate: ['teamA', 'teamB'] }).populate('winner', 'name').sort({ resultDate: -1 }).limit(5),
    ]);

    res.json({
      totalSports,
      totalTournaments,
      totalTeams,
      totalPlayers,
      totalMatches,
      upcomingMatches,
      completedMatches,
      recentTournaments,
      recentResults,
    });
  } catch (error) {
    next(error);
  }
});

app.get('/', (req, res) => {
  res.send('SportTrack API is running...');
});

// Error Handler
app.use((err, req, res, next) => {
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  res.status(statusCode);
  res.json({
    message: err.message,
    stack: process.env.NODE_ENV === 'production' ? null : err.stack,
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`));
