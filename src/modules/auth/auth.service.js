const User = require('../users/user.model');

class AuthService {
    static async register({ name, email, password, role }) {
        // Check if user exists
        const userExists = await User.findOne({ email });
        if (userExists) {
            const error = new Error('User with this email already exists');
            error.statusCode = 400;
            throw error;
        }

        // Create user
        const user = await User.create({
            name,
            email,
            password,
            role
        });

        const token = user.getSignedJwtToken();
        return { user, token };
    }

    static async login(email, password) {
        // Validate email & password
        if (!email || !password) {
            const error = new Error('Please provide an email and password');
            error.statusCode = 400;
            throw error;
        }

        // Check for user
        const user = await User.findOne({ email }).select('+password');

        if (!user) {
            const error = new Error('Invalid credentials');
            error.statusCode = 401;
            throw error;
        }

        // Check if password matches
        const isMatch = await user.matchPassword(password);

        if (!isMatch) {
            const error = new Error('Invalid credentials');
            error.statusCode = 401;
            throw error;
        }

        const token = user.getSignedJwtToken();
        return { user, token };
    }

    static async getMe(id) {
        return await User.findById(id);
    }
}

module.exports = AuthService;
