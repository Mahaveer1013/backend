const jwt = require("jsonwebtoken");
const { User } = require('./models');
const { SECRET_KEY } = require("./constants");

const authenticate = async (req, res, next) => {
    try {
        const token = req.headers?.authorization?.split(" ")?.[1] || req?.cookies?.token;

        if (!token) return res.redirect('/login');

        const decoded = jwt.verify(token, SECRET_KEY);

        const user = await User.findByIdAndUpdate(
            decoded.id,
            { $set: { lastLogin: new Date() } },
            { new: true }
        );

        if (!user) return res.redirect('/login');

        req.user = user;
        next();
    } catch (err) {
        console.log(err);
        res.redirect('/login');
    }
};

// Admin-only Middleware
const adminOnly = (req, res, next) => {

    if(req.cookies?.role != 1) return res.status(403).send('Access denied. Admin privileges required.');
    // if (req.user?.role != 1) return res.status(403).send('Access denied. Admin privileges required.');

    next();
};

module.exports = {
    authenticate,
    adminOnly
}
