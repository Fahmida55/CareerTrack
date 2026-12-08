const Skill = require('../models/Skill');

const getSkills = async (req, res) => {
  try {
    const skills = await Skill.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(skills);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const addSkill = async (req, res) => {
  try {
    const { name, level, progress, resource } = req.body;
    if (!name) {
      return res.status(400).json({ message: 'স্কিলের নাম দিন' });
    }

    const skill = await Skill.create({
      user: req.user._id,
      name,
      level: level || 'Beginner',
      progress: Number(progress) || 0,
      resource: resource || '',
    });

    res.status(201).json(skill);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateSkill = async (req, res) => {
  try {
    const skill = await Skill.findById(req.params.id);
    if (!skill) return res.status(404).json({ message: 'স্কিল পাওয়া যায়নি' });

    if (skill.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'অনুমতি নেই' });
    }

    skill.name = req.body.name ?? skill.name;
    skill.level = req.body.level ?? skill.level;
    skill.progress = req.body.progress !== undefined ? Number(req.body.progress) : skill.progress;
    skill.resource = req.body.resource ?? skill.resource;

    const updated = await skill.save();
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteSkill = async (req, res) => {
  try {
    const skill = await Skill.findById(req.params.id);
    if (!skill) return res.status(404).json({ message: 'স্কিল পাওয়া যায়নি' });

    if (skill.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'অনুমতি নেই' });
    }

    await skill.deleteOne();
    res.json({ message: 'স্কিল ডিলিট হয়েছে' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getSkills, addSkill, updateSkill, deleteSkill };