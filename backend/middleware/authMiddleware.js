const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  try {
    let token;

    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith('Bearer')
    ) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({ message: 'অনুমতি নেই, অনুগ্রহ করে লগইন করুন' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select('-password');

    if (!req.user) {
      return res.status(401).json({ message: 'ইউজার খুঁজে পাওয়া যায়নি' });
    }

    next();
  } catch (error) {
    res.status(401).json({ message: 'টোকেন সঠিক নয় বা মেয়াদ শেষ হয়ে গেছে' });
  }
};

module.exports = { protect };