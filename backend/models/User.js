const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'নাম দেওয়া আবশ্যক'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'ইমেইল দেওয়া আবশ্যক'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, 'পাসওয়ার্ড দেওয়া আবশ্যক'],
      minlength: [6, 'পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে'],
    },
    careerGoal: {
      type: String,
      default: 'Software Engineer',
    },
    bio: {
      type: String,
      default: '',
    },
    resetPasswordToken: String,
    resetPasswordExpire: Date,
  },
  { timestamps: true }
);

// পাসওয়ার্ড সেভ করার আগে অটোমেটিক হ্যাশ (নিরাপদ) করা
userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 10);
});

// লগইনের সময় পাসওয়ার্ড ম্যাচিং চেক করা
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);