const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const checkRole = require('../middleware/role');

// THE FIX: Add 'getAllCases' and 'getAnalytics' to the import list.
const {
    reportCase,
    getMyCases,
    getAvailableCases,
    getVolunteerCases,
    acceptCase,
    resolveCase,
    getAllCases,
    getAnalytics
} = require('../controllers/caseController');

// --- User Routes ---
router.post('/report', auth, checkRole('user'), reportCase);
router.get('/my-cases', auth, checkRole('user'), getMyCases);

// --- Volunteer Routes ---
router.get('/available', [auth, checkRole('volunteer')], getAvailableCases);
router.get('/my-assigned', [auth, checkRole('volunteer')], getVolunteerCases);
router.patch('/:id/accept', [auth, checkRole('volunteer')], acceptCase);
router.patch('/:id/resolve', [auth, checkRole('volunteer')], resolveCase);

// --- Admin Routes ---
// These lines will now work because the functions have been imported correctly.
router.get('/all', [auth, checkRole('admin')], getAllCases);
router.get('/analytics', [auth, checkRole('admin')], getAnalytics);

module.exports = router;