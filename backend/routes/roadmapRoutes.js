const express = require('express');
const router = express.Router();
const {
  getMilestones,
  addMilestone,
  updateMilestone,
  deleteMilestone,
} = require('../controllers/roadmapController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', protect, getMilestones);
router.post('/', protect, addMilestone);
router.put('/:id', protect, updateMilestone);
router.delete('/:id', protect, deleteMilestone);

module.exports = router;