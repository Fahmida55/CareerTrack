const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: [true, 'টাস্কের নাম দেওয়া আবশ্যক'],
      trim: true,
    },
    completed: {
      type: Boolean,
      default: false,
    },
    hours: {
      type: Number,
      default: 1,
      min: 0,
    },
    dueDate: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Task', taskSchema);