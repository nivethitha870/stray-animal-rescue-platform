const Case = require('../models/Case');
const User = require('../models/User');

// @desc    Report a new case
// @route   POST /api/cases/report
exports.reportCase = async (req, res) => {
    // MODIFIED: Destructure the new fields from the request body.
    // We now expect 'imageBase64', 'location' (as an object), and an optional 'address'.
    const { caseType, animal, imageBase64, location, address } = req.body;

    // Add robust validation for the new location object.
    if (!location || !location.coordinates || !Array.isArray(location.coordinates) || location.coordinates.length !== 2) {
        return res.status(400).json({ message: 'Invalid or missing location coordinates.' });
    }

    try {
        // MODIFIED: Create a new Case instance with the updated schema.
        const newCase = new Case({
            caseType,
            animal,
            imageBase64, // Save the Base64 image string
            location: {
                type: 'Point',
                // Ensure coordinates are stored in [longitude, latitude] order
                coordinates: [location.coordinates[0], location.coordinates[1]]
            },
            address, // Save the human-readable address
            reportedBy: req.user.id // Get user ID from the auth middleware
        });

        const savedCase = await newCase.save();
        
        // Emit a socket event to notify all clients of the new case
        req.io.emit('newCaseAvailable', savedCase);

        res.status(201).json(savedCase);
    } catch (err) {
        // Improved error logging
        console.error("--- ERROR IN reportCase ---", err);
        res.status(500).send('Server Error');
    }
};

// @desc    Get all cases reported by the logged-in user
// @route   GET /api/cases/my-cases
exports.getMyCases = async (req, res) => {
    try {
        const cases = await Case.find({ reportedBy: req.user.id }).sort({ createdAt: -1 });
        res.status(200).json(cases);
    } catch (err) {
        console.error("--- ERROR IN getMyCases ---", err);
        res.status(500).send('Server Error');
    }
};

// @desc    Get all available cases for volunteers
// @route   GET /api/cases/available
exports.getAvailableCases = async (req, res) => {
    try {
        const cases = await Case.find({ status: 'Reported' }).sort({ createdAt: -1 });
        res.status(200).json(cases);
    } catch (err)
 {
        console.error("--- ERROR IN getAvailableCases ---", err);
        res.status(500).send('Server Error');
    }
};

// @desc    Get all cases assigned to the logged-in volunteer
// @route   GET /api/cases/my-assigned
exports.getVolunteerCases = async (req, res) => {
    try {
        const cases = await Case.find({ assignedTo: req.user.id }).sort({ createdAt: -1 });
        res.status(200).json(cases);
    } catch (err) {
        console.error("--- ERROR IN getVolunteerCases ---", err);
        res.status(500).send('Server Error');
    }
};

// @desc    Volunteer accepts a case
// @route   PATCH /api/cases/:id/accept
exports.acceptCase = async (req, res) => {
    try {
        const caseToAccept = await Case.findById(req.params.id);

        if (!caseToAccept) {
            return res.status(404).json({ message: 'Case not found' });
        }

        if (caseToAccept.assignedTo || caseToAccept.status !== 'Reported') {
            return res.status(400).json({ message: 'Case is no longer available' });
        }

        caseToAccept.assignedTo = req.user.id;
        caseToAccept.status = 'In Progress';

        const updatedCase = await caseToAccept.save();
        
        // Emit an event so all users see the case is no longer available
        req.io.emit('caseUpdated', updatedCase);

        res.status(200).json(updatedCase);
    } catch (err) {
        console.error("--- ERROR IN acceptCase ---", err);
        res.status(500).send('Server Error');
    }
};

// @desc    Volunteer resolves a case
// @route   PATCH /api/cases/:id/resolve
exports.resolveCase = async (req, res) => {
    const { resolutionProofUrl } = req.body;

    if (!resolutionProofUrl) {
        return res.status(400).json({ message: 'Proof of completion is required' });
    }

    try {
        const caseToResolve = await Case.findById(req.params.id);

        if (!caseToResolve) {
            return res.status(404).json({ message: 'Case not found' });
        }

        if (caseToResolve.assignedTo.toString() !== req.user.id) {
            return res.status(403).json({ message: 'You are not assigned to this case' });
        }

        caseToResolve.status = 'Resolved';
        caseToResolve.resolvedAt = Date.now();
        caseToResolve.resolutionProofUrl = resolutionProofUrl;

        const updatedCase = await caseToResolve.save();
        
        // Emit an event so the user who reported it sees the new 'Resolved' status
        req.io.emit('caseUpdated', updatedCase);
        
        res.status(200).json(updatedCase);
    } catch (err) {
        console.error("--- ERROR IN resolveCase ---", err);
        res.status(500).send('Server Error');
    }
};
// ... (keep all existing controller functions)

// @desc    Get ALL cases (for admin management)
// @route   GET /api/cases/all
exports.getAllCases = async (req, res) => {
    try {
        // Populate 'reportedBy' and 'assignedTo' to get user names instead of just IDs
        const cases = await Case.find({})
            .populate('reportedBy', 'fullName email') // Get name and email of the reporter
            .populate('assignedTo', 'fullName email') // Get name and email of the volunteer
            .sort({ createdAt: -1 });
        res.status(200).json(cases);
    } catch (err) {
        console.error("--- ERROR IN getAllCases ---", err);
        res.status(500).send('Server Error');
    }
};

// @desc    Get aggregated analytics data
// @route   GET /api/cases/analytics
exports.getAnalytics = async (req, res) => {
    try {
        // 1. Hotspot Data: Group cases by address and count them
        const hotspots = await Case.aggregate([
            { $group: { _id: "$address", count: { $sum: 1 }, coords: { $first: "$location.coordinates" } } },
            { $sort: { count: -1 } },
            { $limit: 20 } // Get top 20 hotspots
        ]);

        // 2. Rescue Statistics: Count cases by status
        const statsByStatus = await Case.aggregate([
            { $group: { _id: "$status", count: { $sum: 1 } } }
        ]);

        // 3. Volunteer Efficiency: Count resolved cases per volunteer
        const volunteerPerformance = await Case.aggregate([
            { $match: { status: 'Resolved', assignedTo: { $ne: null } } },
            { $group: { _id: "$assignedTo", resolvedCount: { $sum: 1 } } },
            { $sort: { resolvedCount: -1 } },
            { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'volunteerInfo' } },
            { $unwind: "$volunteerInfo" },
            { $project: { _id: 0, volunteerId: "$_id", volunteerName: "$volunteerInfo.fullName", resolvedCount: 1 } }
        ]);



        // 4. MODIFIED: Calculate Average Resolution Time
        const avgResolutionTime = await Case.aggregate([
            // Stage 1: Filter for resolved cases. We no longer need to check if resolvedAt exists here.
            { $match: { 
                status: 'Resolved'
            }},
            // Stage 2: Calculate the duration.
            // THE FIX: Use the $ifNull operator. It says: "try to use '$resolvedAt', 
            // but if it's null or missing, use '$updatedAt' instead."
            { $project: {
                resolutionDuration: { 
                    $subtract: [
                        { $ifNull: ["$resolvedAt", "$updatedAt"] }, 
                        "$createdAt"
                    ] 
                }
            }},
            // Stage 3: Calculate the average
            { $group: {
                _id: null,
                averageTime: { $avg: "$resolutionDuration" }
            }}
        ]);

        const averageTimeInMs = avgResolutionTime.length > 0 ? avgResolutionTime[0].averageTime : 0;

        res.status(200).json({
            hotspots,
            statsByStatus,
            volunteerPerformance,
            averageResolutionTime: averageTimeInMs
        });
    } catch (err) {
        console.error("--- ERROR IN getAnalytics ---", err);
        res.status(500).send('Server Error');
    }
};