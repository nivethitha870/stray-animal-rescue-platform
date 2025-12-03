// This middleware checks if the user's role is one of the allowed roles.
const checkRole = (...allowedRoles) => {
    return (req, res, next) => {
        if (!req.user || !allowedRoles.includes(req.user.role)) {
            return res.status(403).json({ message: 'Forbidden: You do not have the required permissions.' });
        }
        next();
    };
};

// CORRECT: Make sure you are exporting the function itself, NOT an object.
module.exports = checkRole;