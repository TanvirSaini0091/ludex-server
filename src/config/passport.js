const passport = require('passport');
const SteamStrategy = require('passport-steam').Strategy;
const PORT = process.env.PORT || 3000;

passport.use(new SteamStrategy({
    returnURL: `http://localhost:${PORT}/api/auth/steam/return`,
    realm: `http://localhost:${PORT}/`,
    apiKey: process.env.STEAM_API_KEY
  },
  function(identifier, profile, done) {
    process.nextTick(function () {
      profile.identifier = identifier;
      return done(null, profile);
    });
  }
));

passport.serializeUser(function(user, done) {
  done(null, user);
});

passport.deserializeUser(function(obj, done) {
  done(null, obj);
});

module.exports = passport;
