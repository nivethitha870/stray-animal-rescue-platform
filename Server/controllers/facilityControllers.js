const Facility = require('../models/Facility');

// @desc    Get all facilities
// @route   GET /api/facilities
exports.getAllFacilities = async (req, res) => {
    try {
        const facilities = await Facility.find({});
        res.status(200).json(facilities);
    } catch (err) {
        console.error("--- ERROR IN getAllFacilities ---", err);
        res.status(500).send('Server Error');
    }
};

exports.addFacility = async (req, res) => {
    // 1. Destructure all required fields from the request body
    const { name, type, address, location } = req.body;

    // 2. Add robust validation
    if (!name || !type || !location || !location.coordinates) {
        return res.status(400).json({ message: 'Please provide all required fields: name, type, and location.' });
    }
    if (!Array.isArray(location.coordinates) || location.coordinates.length !== 2) {
        return res.status(400).json({ message: 'Invalid location coordinates.' });
    }

    try {
        const newFacility = new Facility({
            name,
            type,
            address, // Address is optional but good to have
            location: {
                type: 'Point',
                coordinates: [location.coordinates[0], location.coordinates[1]] // [lng, lat]
            }
        });

        const savedFacility = await newFacility.save();
        res.status(201).json(savedFacility);

    } catch (err) {
        console.error("--- ERROR IN addFacility ---", err);
        // Handle potential duplicate key errors if you add a unique index on 'name'
        if (err.code === 11000) {
            return res.status(400).json({ message: 'A facility with this name already exists.' });
        }
        res.status(500).send('Server Error');
    }
};