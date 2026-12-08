const Roadmap = require('../models/Roadmap');

// ইউজারের সব মাইলস্টোন দেখা
const getMilestones = async (req, res) => {
  try {
    const milestones = await Roadmap.find({ user: req.user._id }).sort({ createdAt: 1 });
    res.json(milestones);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// নতুন মাইলস্টোন যোগ করা
const addMilestone = async (req, res) => {
  try {
    const { career, title, description, status } = req.body;

    if (!career || !title) {
      return res.status(400).json({ message: 'ক্যারিয়ার এবং মাইলস্টোনের নাম দিন' });
    }

    const isDone = status === 'Completed';
    const milestone = await Roadmap.create({
      user: req.user._id,
      career,
      title,
      description: description || '',
      status: status || 'Upcoming',
      completed: isDone,
    });

    res.status(201).json(milestone);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// মাইলস্টোন আপডেট বা Completed মার্ক করা
const updateMilestone = async (req, res) => {
  try {
    const milestone = await Roadmap.findById(req.params.id);

    if (!milestone) {
      return res.status(404).json({ message: 'মাইলস্টোন পাওয়া যায়নি' });
    }

    if (milestone.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'অনুমতি নেই' });
    }

    milestone.career = req.body.career ?? milestone.career;
    milestone.title = req.body.title ?? milestone.title;
    milestone.description = req.body.description ?? milestone.description;

    if (req.body.completed !== undefined) {
      milestone.completed = req.body.completed;
      milestone.status = req.body.completed ? 'Completed' : 'In Progress';
    } else if (req.body.status) {
      milestone.status = req.body.status;
      milestone.completed = req.body.status === 'Completed';
    }

    const updated = await milestone.save();
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// মাইলস্টোন ডিলিট করা
const deleteMilestone = async (req, res) => {
  try {
    const milestone = await Roadmap.findById(req.params.id);

    if (!milestone) {
      return res.status(404).json({ message: 'মাইলস্টোন পাওয়া যায়নি' });
    }

    if (milestone.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'অনুমতি নেই' });
    }

    await milestone.deleteOne();
    res.json({ message: 'মাইলস্টোন ডিলিট হয়েছে' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getMilestones,
  addMilestone,
  updateMilestone,
  deleteMilestone,
};