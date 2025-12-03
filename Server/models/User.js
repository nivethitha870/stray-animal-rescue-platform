const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
    fullName: {
        type: String,
        required: [true, 'Please provide a full name'],
        trim: true
    },
    mobileNumber: {
        type: String,
        required: [true, 'Please provide a mobile number']
    },
    email: {
        type: String,
        required: [true, 'Please provide an email'],
        unique: true,
        match: [
            /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
            'Please provide a valid email'
        ]
    },
    password: {
        type: String,
        required: [true, 'Please provide a password'],
        minlength: 8,
        select: false // Do not return password by default on queries
    },
    role: {
        type: String,
        enum: ['volunteer', 'admin', 'user'], // Only these values are allowed
        required: [true, 'Please provide a role']
    }
}, { timestamps: true });

module.exports = mongoose.model('User', UserSchema);