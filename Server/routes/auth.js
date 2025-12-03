const express = require('express');
const router = express.Router();
const { register, signin } = require('../controllers/authController');

// Define the registration and sign-in routes
router.post('/register', register);
router.post('/signin', signin);

module.exports = router;