const passport = require('passport');

const steamLogin = passport.authenticate('steam', { failureRedirect: '/' });

const steamLoginReturn = [
  passport.authenticate('steam', { failureRedirect: '/' }),
  function(req, res) {
    res.redirect(`${process.env.CLIENT_URL}/dashboard`);
  }
];

const getCurrentUser = (req, res) => {
    if (req.isAuthenticated()) {
        res.json({ authenticated: true, user: req.user });
    } else {
        res.status(401).json({ authenticated: false, user: null });
    }
};

const logout = (req, res, next) => {
    req.logout((err) => {
        if (err) { return next(err); }
        res.redirect(process.env.CLIENT_URL);
    });
};

module.exports = {
    steamLogin,
    steamLoginReturn,
    getCurrentUser,
    logout
};
