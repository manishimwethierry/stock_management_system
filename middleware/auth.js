function isAuthenticated(req, res, next) {
    if (req.session && req.session.userId) {
        return next();
    }
    req.flash('error', 'Please login to access this page');
    res.redirect('/login');
}

function isAdmin(req, res, next) {
    if (req.session && req.session.userRole === 'admin') {
        return next();
    }
    req.flash('error', 'Access denied. Admin privileges required.');
    res.redirect('/dashboard');
}

function isStaff(req, res, next) {
    if (req.session && (req.session.userRole === 'staff' || req.session.userRole === 'admin')) {
        return next();
    }
    req.flash('error', 'Access denied.');
    res.redirect('/login');
}

function setUser(req, res, next) {
    if (req.session && req.session.userId) {
        res.locals.user = {
            id: req.session.userId,
            name: req.session.userName,
            role: req.session.userRole
        };
        res.locals.isAdmin = req.session.userRole === 'admin';
    } else {
        res.locals.user = null;
        res.locals.isAdmin = false;
    }
    next();
}

module.exports = { isAuthenticated, isAdmin, isStaff, setUser };

