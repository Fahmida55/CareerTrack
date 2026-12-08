const Task = require('../models/Task');

const getTasks = async (req, res) => {
  try {
    const tasks = await Task.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const addTask = async (req, res) => {
  try {
    const { title, hours, dueDate } = req.body;
    if (!title) {
      return res.status(400).json({ message: 'টাস্কের নাম দিন' });
    }

    const task = await Task.create({
      user: req.user._id,
      title,
      hours: Number(hours) || 1,
      dueDate: dueDate || '',
    });

    res.status(201).json(task);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'টাস্ক পাওয়া যায়নি' });

    if (task.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'অনুমতি নেই' });
    }

    task.title = req.body.title ?? task.title;
    task.completed = req.body.completed !== undefined ? req.body.completed : task.completed;
    task.hours = req.body.hours !== undefined ? Number(req.body.hours) : task.hours;
    task.dueDate = req.body.dueDate ?? task.dueDate;

    const updated = await task.save();
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'টাস্ক পাওয়া যায়নি' });

    if (task.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'অনুমতি নেই' });
    }

    await task.deleteOne();
    res.json({ message: 'টাস্ক ডিলিট হয়েছে' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getTasks, addTask, updateTask, deleteTask };