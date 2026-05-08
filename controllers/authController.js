const User = require('../models/User');

class AuthController {
    static getLogin(req, res) {
        if (req.session.userId) {
            return res.redirect('/');
        }
        res.render('auth/login', { title: 'Login - Thierry Tech Solution' });
    }

    static async postLogin(req, res) {
        const { email, password } = req.body;
        
        if (!email || !password) {
            req.flash('error', 'Please provide email and password');
            return res.redirect('/login');
        }

        const user = await User.findByEmail(email);
        
        if (!user) {
            req.flash('error', 'Invalid email or password');
            return res.redirect('/login');
        }

        const isValid = User.verifyPassword(password, user.password);
        
        if (!isValid) {
            req.flash('error', 'Invalid email or password');
            return res.redirect('/login');
        }

        req.session.userId = user.id;
        req.session.userName = user.name;
        req.session.userRole = user.role;
        req.session.userEmail = user.email;

        req.flash('success', `Welcome back, ${user.name}!`);
        
        if (user.role === 'admin') {
            return res.redirect('/admin/dashboard');
        }
        return res.redirect('/staff/dashboard');
    }

    static getRegister(req, res) {
        if (req.session.userId) {
            return res.redirect('/');
        }
        res.render('auth/register', { title: 'Register - Thierry Tech Solution' });
    }

    static async postRegister(req, res) {
        const { name, email, password, confirmPassword, role } = req.body;
        
        if (!name || !email || !password) {
            req.flash('error', 'Please fill in all required fields');
            return res.redirect('/register');
        }

        if (password !== confirmPassword) {
            req.flash('error', 'Passwords do not match');
            return res.redirect('/register');
        }

        if (password.length < 6) {
            req.flash('error', 'Password must be at least 6 characters');
            return res.redirect('/register');
        }

        const existingUser = await User.findByEmail(email);
        if (existingUser) {
            req.flash('error', 'Email already registered');
            return res.redirect('/register');
        }

        try {
            await User.create({
                name,
                email,
                password,
                role: role || 'staff'
            });
            req.flash('success', 'Account created successfully! Please login.');
            res.redirect('/login');
        } catch (error) {
            console.error('Registration error:', error);
            req.flash('error', 'Failed to create account. Please try again.');
            res.redirect('/register');
        }
    }

    static logout(req, res) {
        req.session.destroy((err) => {
            if (err) {
                console.error('Logout error:', err);
            }
            res.redirect('/login');
        });
    }
}

module.exports = AuthController;

