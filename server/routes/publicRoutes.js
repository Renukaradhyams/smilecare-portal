const express = require('express');
const {
  getDoctors,
  getAvailableSlots,
  createAppointment,
} = require('../controllers/publicController');

const router = express.Router();

router.get('/doctors', getDoctors);
router.get('/available-slots', getAvailableSlots);
router.post('/appointments', createAppointment);

module.exports = router;
