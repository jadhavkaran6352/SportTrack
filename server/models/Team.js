const mongoose = require('mongoose');

const teamSchema = mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please add a team name'],
      trim: true,
    },
    logo: {
      type: String,
      default: 'default-team.png',
    },
    captain: {
      type: String,
      required: [true, 'Please add a captain name'],
    },
    coach: {
      type: String,
      required: [true, 'Please add a coach name'],
    },
    contact: {
      type: String,
      required: [true, 'Please add a contact email or number'],
    },
    tournament: {
      type: mongoose.Schema.ObjectId,
      ref: 'Tournament',
      required: true,
    },
    players: [
      {
        type: mongoose.Schema.ObjectId,
        ref: 'Player',
      },
    ],
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Team', teamSchema);
