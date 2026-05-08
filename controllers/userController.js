const User = require('../models/User');

class UserController {
    static async getAllUsers(req, res) {
        try {
            const users = await User.findAll();
            res.render('admin/users', {
                title: 'Manage Users - Thierry Tech Solution',
                users
            });
        } catch (error) {
            console.error('Get users error:', error);
            req.flash('error', 'Failed to load users');
            res.redirect('/admin/dashboard');
        }
    }

    static async getAddUser(req, res) {
        res.render('admin/add-user', {
            title: 'Add User - Thierry Tech Solution'
        });
    }

    static async postAddUser(req, res) {
        try {
            const { name, email, password, role } = req.body;
            
            if (!name || !email || !password || !role) {
                req.flash('error', 'Please fill in all fields');
                return res.redirect('/admin/users/add');
            }

            const existingUser = await User.findByEmail(email);
            if (existingUser) {
                req.flash('error', 'Email already registered');
                return res.redirect('/admin/users/add');
            }

            await User.create({ name, email, password, role });
            req.flash('success', `User "${name}" created successfully!`);
            res.redirect('/admin/users');
        } catch (error) {
            console.error('Add user error:', error);
            req.flash('error', 'Failed to create user');
            res.redirect('/admin/users/add');
        }
    }

    static async getEditUser(req, res) {
        try {
            const user = await User.findById(req.params.id);
            if (!user) {
                req.flash('error', 'User not found');
                return res.redirect('/admin/users');
            }
            res.render('admin/edit-user', {
                title: 'Edit User - Thierry Tech Solution',
                user
            });
        } catch (error) {
            console.error('Get edit user error:', error);
            req.flash('error', 'Failed to load user');
            res.redirect('/admin/users');
        }
    }

    static async postEditUser(req, res) {
        try {
            const { id } = req.params;
            const { name, email, role } = req.body;
            
            await User.update(id, { name, email, role });
            req.flash('success', `User updated successfully!`);
            res.redirect('/admin/users');
        } catch (error) {
            console.error('Edit user error:', error);
            req.flash('error', 'Failed to update user');
            res.redirect(`/admin/users/edit/${req.params.id}`);
        }
    }

    static async deleteUser(req, res) {
        try {
            const { id } = req.params;
            const user = await User.findById(id);
            
            if (!user) {
                req.flash('error', 'User not found');
                return res.redirect('/admin/users');
            }

            // Prevent self-deletion
            if (parseInt(id) === req.session.userId) {
                req.flash('error', 'You cannot delete your own account');
                return res.redirect('/admin/users');
            }

            await User.delete(id);
            req.flash('success', `User "${user.name}" deleted successfully!`);
            res.redirect('/admin/users');
        } catch (error) {
            console.error('Delete user error:', error);
            req.flash('error', 'Failed to delete user');
            res.redirect('/admin/users');
        }
    }
}

module.exports = UserController;

