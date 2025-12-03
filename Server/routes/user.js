const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth'); // All routes here should be protected
const { 
    getUserProfile, 
    updateUserProfile, 
    deleteUserProfile 
} = require('../controllers/userController');

// Route to get the logged-in user's profile
router.get('/me', auth, getUserProfile);

// Route to update the user's profile
router.put('/update', auth, updateUserProfile);

// Route to delete the user's profile
router.delete('/delete', auth, deleteUserProfile);

module.exports = router;