const mongoose = require('mongoose');

const playerSchema = mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please add a player name'],
      trim: true,
    },
    image: {
      type: String,
      default: '',
    },
    dateOfBirth: {
      type: Date,
    },
    age: {
      type: Number,
    },
    jerseyNumber: {
      type: Number,
      required: [true, 'Please add a jersey number'],
    },
    position: {
      type: String,
      required: [true, 'Please add a playing position'],
    },
    tournament: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Tournament',
      required: [true, 'Please assign player to a tournament'],
    },
    team: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Team',
      required: [true, 'Please assign player to a team'],
    },
    statistics: {
      matchesPlayed: { type: Number, default: 0 },
      wins: { type: Number, default: 0 },
      goals: { type: Number, default: 0 },
      runs: { type: Number, default: 0 },
      points: { type: Number, default: 0 },
      assists: { type: Number, default: 0 },
      performance: { type: String, default: 'Good' },
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Player', playerSchema);
