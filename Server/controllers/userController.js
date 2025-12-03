const User = require('../models/User');

// @desc    Get current logged-in user's profile
// @route   GET /api/user/me
exports.getUserProfile = async (req, res) => {
    try {
        // req.user.id is attached by the 'auth' middleware
        const user = await User.findById(req.user.id).select('-password'); // Exclude password from response
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        res.status(200).json(user);
    } catch (err) {
        console.error("--- ERROR IN getUserProfile ---", err);
        res.status(500).send('Server Error');
    }
};

// @desc    Update user profile (name and mobile number)
// @route   PUT /api/user/update
exports.updateUserProfile = async (req, res) => {
    const { fullName, mobileNumber } = req.body;
    try {
        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        user.fullName = fullName || user.fullName;
        user.mobileNumber = mobileNumber || user.mobileNumber;

        const updatedUser = await user.save();
        res.status(200).json(updatedUser);
    } catch (err) {
        console.error("--- ERROR IN updateUserProfile ---", err);
        res.status(500).send('Server Error');
    }
};

// @desc    Delete user profile
// @route   DELETE /api/user/delete
exports.deleteUserProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        await user.deleteOne(); // Use deleteOne() on the document instance
        // In a real app, you might also want to disassociate their cases, etc.

        res.status(200).json({ message: 'User account deleted successfully.' });
    } catch (err) {
        console.error("--- ERROR IN deleteUserProfile ---", err);
        res.status(500).send('Server Error');
    }
};