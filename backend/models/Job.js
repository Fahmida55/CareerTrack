const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    company: {
      type: String,
      required: [true, 'কোম্পানির নাম দেওয়া আবশ্যক'],
      trim: true,
    },
    position: {
      type: String,
      required: [true, 'পদের নাম দেওয়া আবশ্যক'],
      trim: true,
    },
    applicationDate: {
      type: String,
      default: '',
    },
    interviewDate: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      enum: ['Saved', 'Applied', 'Interview', 'Offer', 'Rejected'],
      default: 'Applied',
    },
    notes: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Job', jobSchema);