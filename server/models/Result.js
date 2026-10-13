const mongoose = require('mongoose');

const resultSchema = mongoose.Schema(
  {
    match: {
      type: mongoose.Schema.ObjectId,
      ref: 'Match',
      required: true,
      unique: true, // One result per match
    },
    tournament: {
      type: mongoose.Schema.ObjectId,
      ref: 'Tournament',
      required: true,
    },
    winner: {
      type: mongoose.Schema.ObjectId,
      ref: 'Team',
    },
    score: {
      teamA: { type: Number, required: true },
      teamB: { type: Number, required: true },
    },
    resultDate: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Result', resultSchema);
