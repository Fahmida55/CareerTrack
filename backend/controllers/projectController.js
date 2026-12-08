const Project = require('../models/Project');

const getProjects = async (req, res) => {
  try {
    const projects = await Project.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(projects);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const addProject = async (req, res) => {
  try {
    const { title, description, techStack, githubUrl, liveUrl, status } = req.body;
    if (!title) {
      return res.status(400).json({ message: 'প্রজেক্টের নাম দিন' });
    }

    const project = await Project.create({
      user: req.user._id,
      title,
      description: description || '',
      techStack: techStack || '',
      githubUrl: githubUrl || '',
      liveUrl: liveUrl || '',
      status: status || 'In Progress',
    });

    res.status(201).json(project);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: 'প্রজেক্ট পাওয়া যায়নি' });

    if (project.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'অনুমতি নেই' });
    }

    project.title = req.body.title ?? project.title;
    project.description = req.body.description ?? project.description;
    project.techStack = req.body.techStack ?? project.techStack;
    project.githubUrl = req.body.githubUrl ?? project.githubUrl;
    project.liveUrl = req.body.liveUrl ?? project.liveUrl;
    project.status = req.body.status ?? project.status;

    const updated = await project.save();
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: 'প্রজেক্ট পাওয়া যায়নি' });

    if (project.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'অনুমতি নেই' });
    }

    await project.deleteOne();
    res.json({ message: 'প্রজেক্ট ডিলিট হয়েছে' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getProjects, addProject, updateProject, deleteProject };