const mongoose = require('mongoose');

const tournamentSchema = mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please add a tournament name'],
      trim: true,
    },
    sport: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Sport',
      required: [true, 'Please select a sport'],
    },
    description: {
      type: String,
      required: [true, 'Please add a description'],
    },
    startDate: {
      type: Date,
      required: [true, 'Please add a start date'],
    },
    endDate: {
      type: Date,
      required: [true, 'Please add an end date'],
    },
    venue: {
      type: String,
      required: [true, 'Please add a venue'],
    },
    format: {
      type: String,
      required: [true, 'Please add a format'],
      enum: ['Knockout', 'League', 'Round Robin'],
    },
    maxTeams: {
      type: Number,
      required: [true, 'Please add max teams allowed'],
      default: 8,
    },
    status: {
      type: String,
      enum: ['Upcoming', 'Ongoing', 'Completed', 'Postponed', 'Cancelled'],
      default: 'Upcoming',
    },
    image: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Tournament', tournamentSchema);
