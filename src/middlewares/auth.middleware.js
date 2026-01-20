const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
    let token;

    if (
        req.headers.authorization &&
        req.headers.authorization.startsWith('Bearer')
    ) {
        try {
            token = req.headers.authorization.split(' ')[1];

            let decoded;
            try {
                // Try verifying with Supabase Secret first
                decoded = jwt.verify(token, process.env.SUPABASE_JWT_SECRET);
                // Fetch user from MongoDB using the Supabase UID (sub)
                const user = await User.findOne({ supabaseUid: decoded.sub });
                if (!user) {
                    return res.status(401).json({ message: 'Not authorized, user not found' });
                }
                req.user = user;
            } catch (errSupabase) {
                // If Supabase verification fails, try Local JWT Secret (for dev-login)
                try {
                    decoded = jwt.verify(token, process.env.JWT_SECRET);
                    // For local JWT, payload has id directly
                    const user = await User.findById(decoded.id);
                    if (!user) {
                        return res.status(401).json({ message: 'Not authorized, local user not found' });
                    }
                    req.user = user;
                } catch (errLocal) {
                    console.error("Token verification failed. Supabase:", errSupabase.message);
                    console.error("Token verification failed. Local:", errLocal.message);
                    console.error("Token used:", token.substring(0, 10) + "...");
                    return res.status(401).json({ message: 'Not authorized, token failed', details: { supabase: errSupabase.message, local: errLocal.message } });
                }
            }

            next();
        } catch (error) {
            console.error(error);
            res.status(401).json({ message: 'Not authorized, token failed' });
        }
    } else {
        res.status(401).json({ message: 'Not authorized, no token' });
    }
};

// Grant access to specific roles
const authorize = (...roles) => {
    return (req, res, next) => {
        if (!req.user || !roles.includes(req.user.role)) {
            return res.status(403).json({
                message: `User role ${req.user ? req.user.role : 'unknown'} is not authorized to access this route`
            });
        }
        next();
    };
};

module.exports = { protect, authorize };
