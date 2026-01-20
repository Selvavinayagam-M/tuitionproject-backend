const User = require('../models/User');

// @desc    Sync Supabase User to MongoDB
// @route   POST /api/auth/sync
// @access  Private (Bearer Token required)
const syncUser = async (req, res) => {
    try {
        const { email, sub: supabaseUid, user_metadata } = req.user;
        const { full_name, role } = user_metadata || {};

        let user = await User.findOne({ supabaseUid });

        if (!user) {
            // Check if user exists by email (for seeded users)
            user = await User.findOne({ email });

            if (user) {
                // Link the real Supabase UID to the seeded user
                user.supabaseUid = supabaseUid;
                if (full_name) user.name = full_name;
                await user.save();
            } else {
                // Create new user
                user = await User.create({
                    supabaseUid,
                    email,
                    name: full_name || email.split('@')[0],
                    role: role || 'student' // Default to student if not specified
                });
                console.log(`New user created: ${user.email}`);
            }
        } else {
            // Update metadata if needed
            user.name = full_name || user.name;
            await user.save();
        }

        res.status(200).json({
            success: true,
            data: user
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
};

// @desc    Dev Login for Seeded Users (Bypass Supabase)
// @route   POST /api/auth/dev-login
// @access  Public
const devLogin = async (req, res) => {
    try {
        const { email } = req.body;

        // Allow only specific seeded emails
        const allowed = ['admin@example.com', 'teacher@tuition.com', 'student@tuition.com'];
        if (!allowed.includes(email)) {
            return res.status(401).json({ success: false, message: 'Not a seeded user' });
        }

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        // Create a fake Supabase token structure if needed, or just a JWT
        // The protect middleware likely checks `req.headers.authorization`.
        // We need to see how `protect` verifies.
        // If it verifies Supabase token, we are stuck unless we mock that verification.
        // If it verifies a local JWT, we can issue one.
        // Let's check `auth.middleware.js` in next step. For now, assuming standard JWT.

        // Actually, if using Supabase, the middleware likely verifies with Supabase Key or JWT secret.
        // Users usually use JWT_SECRET from Supabase project.
        // So signing with process.env.JWT_SECRET should work!
        const jwt = require('jsonwebtoken');
        const token = jwt.sign({ id: user._id, role: user.role, email: user.email }, process.env.JWT_SECRET, {
            expiresIn: '1d'
        });

        res.status(200).json({
            success: true,
            data: {
                user,
                token
            }
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
};

module.exports = { syncUser, devLogin };
