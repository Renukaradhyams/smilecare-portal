const express = require('express');
const { getAllPatients } = require('../controllers/patientController');

const router = express.Router();

router.get('/patients', getAllPatients);

module.exports = router;
