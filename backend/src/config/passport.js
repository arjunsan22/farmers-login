const passport = require('passport');
const { Strategy: GoogleStrategy } = require('passport-google-oauth20');
const User = require('../models/userModel');
const { generateUniqueReferralCode } = require('../utils/referral');

if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  passport.use(
    new GoogleStrategy(
      {
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL:
          process.env.GOOGLE_CALLBACK_URL ||
          'http://localhost:8080/api/auth/google/callback',
      },
      async (accessToken, refreshToken, profile, done) => {
        try {
          const email = profile.emails?.[0]?.value?.toLowerCase();
          if (!email) {
            return done(null, false, { message: 'no_email' });
          }

          let user = await User.findOne({
            $or: [{ googleId: profile.id }, { email }],
          });

          if (user && user.isBlocked) {
            return done(null, false, { message: 'blocked' });
          }

          if (user && user.isAdmin) {
            return done(null, false, { message: 'admin_not_allowed' });
          }

          if (user) {
            let needsSave = false;
            if (!user.googleId) {
              user.googleId = profile.id;
              needsSave = true;
            }
            if (!user.referralCode) {
              user.referralCode = await generateUniqueReferralCode();
              needsSave = true;
            }
            if (!user.userImage && profile.photos?.[0]?.value) {
              user.userImage = profile.photos[0].value;
              needsSave = true;
            }
            if (needsSave) await user.save();
            return done(null, user);
          }

          user = new User({
            firstname: profile.name?.givenName || 'Farmer',
            lastname: profile.name?.familyName || 'User',
            email,
            googleId: profile.id,
            userImage: profile.photos?.[0]?.value || '',
            referralCode: await generateUniqueReferralCode(),
          });
          await user.save();
          return done(null, user);
        } catch (error) {
          console.error('Google OAuth error:', error);
          return done(error, null);
        }
      }
    )
  );
}

module.exports = passport;
