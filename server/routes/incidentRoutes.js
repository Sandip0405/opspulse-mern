const express = require('express');
const { body } = require('express-validator');
const { protect } = require('../middleware/authMiddleware');
const {
  getIncidents,
  getStats,
  createIncident,
  updateIncident,
  deleteIncident,
} = require('../controllers/incidentController');

const router = express.Router();

router.use(protect);

router.get('/stats', getStats);
router.get('/', getIncidents);
router.post(
  '/',
  [
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('description').trim().notEmpty().withMessage('Description is required'),
    body('service').trim().notEmpty().withMessage('Service name is required'),
  ],
  createIncident
);
router.put('/:id', updateIncident);
router.delete('/:id', deleteIncident);

module.exports = router;