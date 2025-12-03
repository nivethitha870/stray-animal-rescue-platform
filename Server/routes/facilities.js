const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const checkRole = require('../middleware/role');
const { getAllFacilities, addFacility } = require('../controllers/facilityControllers');

// This route is accessible to any logged-in user (user, volunteer, or admin)
router.get('/', auth, getAllFacilities);

router.post('/', [auth, checkRole('admin')], addFacility);
module.exports = router;