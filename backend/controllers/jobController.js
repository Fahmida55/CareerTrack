const Job = require('../models/Job');

const getJobs = async (req, res) => {
  try {
    const jobs = await Job.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(jobs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const addJob = async (req, res) => {
  try {
    const { company, position, applicationDate, interviewDate, status, notes } = req.body;
    if (!company || !position) {
      return res.status(400).json({ message: 'কোম্পানি ও পদের নাম দিন' });
    }

    const job = await Job.create({
      user: req.user._id,
      company,
      position,
      applicationDate: applicationDate || '',
      interviewDate: interviewDate || '',
      status: status || 'Applied',
      notes: notes || '',
    });

    res.status(201).json(job);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'তথ্য পাওয়া যায়নি' });

    if (job.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'অনুমতি নেই' });
    }

    job.company = req.body.company ?? job.company;
    job.position = req.body.position ?? job.position;
    job.applicationDate = req.body.applicationDate ?? job.applicationDate;
    job.interviewDate = req.body.interviewDate ?? job.interviewDate;
    job.status = req.body.status ?? job.status;
    job.notes = req.body.notes ?? job.notes;

    const updated = await job.save();
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'তথ্য পাওয়া যায়নি' });

    if (job.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'অনুমতি নেই' });
    }

    await job.deleteOne();
    res.json({ message: 'জব অ্যাপ্লিকেশন ডিলিট হয়েছে' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getJobs, addJob, updateJob, deleteJob };