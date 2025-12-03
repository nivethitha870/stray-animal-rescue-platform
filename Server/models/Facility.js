const mongoose = require('mongoose');

// We can reuse the PointSchema from the Case model, or redefine it here for clarity
const PointSchema = new mongoose.Schema({
    type: {
        type: String,
        enum: ['Point'],
        required: true
    },
    coordinates: {
        type: [Number], // [longitude, latitude]
        required: true
    }
});

const FacilitySchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    type: {
        type: String,
        enum: ['Veterinary Clinic', 'Shelter', 'Blue Cross'],
        required: true
    },
    location: {
        type: PointSchema,
        required: true,
        index: '2dsphere' // Important for finding the 'nearest' facility
    },
    address: {
        type: String
    }
});

module.exports = mongoose.model('Facility', FacilitySchema);