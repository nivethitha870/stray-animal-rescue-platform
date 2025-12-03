const mongoose = require('mongoose');

// Define a GeoJSON Point Schema for storing coordinates.
// This is the standard and most efficient way to store location data in MongoDB.
const PointSchema = new mongoose.Schema({
    type: {
        type: String,
        enum: ['Point'],
        required: true
    },
    coordinates: {
        type: [Number], // Stored as [longitude, latitude]
        required: true
    }
});

const CaseSchema = new mongoose.Schema({
    // User who reported the case
    reportedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    // Volunteer assigned to the case
    assignedTo: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null
    },
    caseType: {
        type: String,
        enum: ['Injured', 'Stuck', 'Abandoned', 'Other'],
        required: [true, 'Please specify a case type']
    },
    animal: {
        type: String,
        enum: ['Dog', 'Cat', 'Bird', 'Cow', 'Other'],
        required: [true, 'Please specify the animal']
    },
    // MODIFIED: Storing the image as a Base64 string.
    // 'imageUrl' is replaced with 'imageBase64'.
    imageBase64: {
        type: String,
        required: [true, 'Please provide an image']
    },
    // MODIFIED: Storing location as a GeoJSON object.
    // 'location' is now an object with a type and coordinates.
    location: {
        type: PointSchema,
        required: [true, 'Please provide a location'],
        index: '2dsphere' // Creates a geospatial index for efficient location-based queries.
    },
    // NEW: A human-readable address string, useful for display purposes.
    address: {
        type: String,
        default: 'Address not available'
    },
    status: {
        type: String,
        enum: ['Reported', 'Assigned', 'In Progress', 'Resolved', 'Closed'],
        default: 'Reported'
    },
    // Details for the history page
    resolvedAt: {
        type: Date
    },
    resolutionProofUrl: {
        type: String // This can be Base64 too, but we'll keep it as a URL for now.
    }
}, { timestamps: true }); // Adds createdAt and updatedAt timestamps

module.exports = mongoose.model('Case', CaseSchema);