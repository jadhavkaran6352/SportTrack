const mongoose = require('mongoose');

const matchSchema = mongoose.Schema(
  {
    tournament: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Tournament',
      required: [true, 'Please select a tournament'],
    },
    sport: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Sport',
    },
    teamA: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Team',
      required: [true, 'Please select Team A'],
    },
    teamB: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Team',
      required: [true, 'Please select Team B'],
    },
    date: {
      type: Date,
      required: [true, 'Please add match date'],
    },
    time: {
      type: String,
      required: [true, 'Please add match time'],
    },
    venue: {
      type: String,
      required: [true, 'Please add match venue'],
    },
    matchType: {
      type: String, // e.g., Group Stage, Semi-Final, Final, League Match
      required: [true, 'Please add match type'],
    },
    status: {
      type: String,
      enum: ['Upcoming', 'Live', 'Completed', 'Postponed', 'Cancelled'],
      default: 'Upcoming',
    },
    score: {
      teamA: { type: Number, default: 0 },
      teamB: { type: Number, default: 0 },
    },
    // Flexible sport-specific detailed scoring object
    scoringData: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    // Timeline of scoring events
    events: [
      {
        id: String,
        time: String,
        team: String,
        type: String, // e.g., 'goal', 'card', 'sub', 'six', 'four', 'wicket', 'point', 'quarter'
        description: String,
        timestamp: { type: Date, default: Date.now },
      },
    ],
    resultText: {
      type: String,
      default: '',
    },
    winner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Team',
    },
  },
  {
    timestamps: true,
  }
);

// Prevent same team playing against itself
matchSchema.pre('validate', function() {
  if (this.teamA && this.teamB && this.teamA.toString() === this.teamB.toString()) {
    throw new Error('Team A and Team B cannot be the same');
  }
});

module.exports = mongoose.model('Match', matchSchema);
