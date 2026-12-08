const User = require('../models/User');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

// JWT টোকেন তৈরি করার ফাংশন
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });
};

// ১. Signup / Register
const registerUser = async (req, res) => {
  try {
    const { name, email, password, careerGoal } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'সবগুলো তথ্য পূরণ করুন' });
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'এই ইমেইল দিয়ে আগেই অ্যাকাউন্ট খোলা হয়েছে' });
    }

    const user = await User.create({
      name,
      email,
      password,
      careerGoal: careerGoal || 'Software Engineer',
    });

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      careerGoal: user.careerGoal,
      bio: user.bio,
      token: generateToken(user._id),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ২. Login
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (user && (await user.matchPassword(password))) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        careerGoal: user.careerGoal,
        bio: user.bio,
        token: generateToken(user._id),
      });
    } else {
      res.status(401).json({ message: 'ইমেইল বা পাসওয়ার্ড ভুল হয়েছে' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ৩. User Profile দেখা
const getProfile = async (req, res) => {
  res.json(req.user);
};

// ৪. User Profile আপডেট করা
const updateProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'ইউজার পাওয়া যায়নি' });
    }

    user.name = req.body.name || user.name;
    user.careerGoal = req.body.careerGoal || user.careerGoal;
    user.bio = req.body.bio !== undefined ? req.body.bio : user.bio;

    if (req.body.password) {
      user.password = req.body.password;
    }

    const updatedUser = await user.save();

    res.json({
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      careerGoal: updatedUser.careerGoal,
      bio: updatedUser.bio,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ৫. Forgot Password (রিসেট টোকেন তৈরি)
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({ message: 'এই ইমেইলে কোনো অ্যাকাউন্ট পাওয়া যায়নি' });
    }

    // ৬ অক্ষরের একটি রিসেট কোড তৈরি
    const resetCode = crypto.randomBytes(3).toString('hex').toUpperCase();
    user.resetPasswordToken = resetCode;
    user.resetPasswordExpire = Date.now() + 15 * 60 * 1000; // ১৫ মিনিট মেয়াদ
    await user.save();

    // (পরবর্তীতে এখানে Nodemailer দিয়ে ইমেইল পাঠানো যাবে)
    res.json({
      message: 'পাসওয়ার্ড রিসেট কোড তৈরি হয়েছে',
      resetCode,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ৬. Reset Password
const resetPassword = async (req, res) => {
  try {
    const { email, resetCode, newPassword } = req.body;

    const user = await User.findOne({
      email,
      resetPasswordToken: resetCode,
      resetPasswordExpire: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({ message: 'রিসেট কোডটি ভুল বা মেয়াদ শেষ হয়ে গেছে' });
    }

    user.password = newPassword;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();

    res.json({ message: 'পাসওয়ার্ড সফলভাবে পরিবর্তন হয়েছে! এখন লগইন করুন।' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  registerUser,
  loginUser,
  getProfile,
  updateProfile,
  forgotPassword,
  resetPassword,
};