const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: [true, 'প্রজেক্টের নাম দেওয়া আবশ্যক'],
      trim: true,
    },
    description: {
      type: String,
      default: '',
    },
    techStack: {
      type: String,
      default: '',
      trim: true,
    },
    githubUrl: {
      type: String,
      default: '',
      trim: true,
    },
    liveUrl: {
      type: String,
      default: '',
      trim: true,
    },
    status: {
      type: String,
      enum: ['Planned', 'In Progress', 'Completed'],
      default: 'In Progress',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Project', projectSchema);