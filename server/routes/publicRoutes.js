const express = require('express');
const {
  getDoctors,
  getAvailableSlots,
  createAppointment,
  trackAppointment,
} = require('../controllers/publicController');

const router = express.Router();

router.get('/doctors', getDoctors);
router.get('/available-slots', getAvailableSlots);
router.post('/appointments', createAppointment);
router.get('/appointments/track/:id', trackAppointment);

module.exports = router;
