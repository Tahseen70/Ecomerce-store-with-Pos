const JwtStrategy = require("passport-jwt").Strategy;
const ExtractJwt = require("passport-jwt").ExtractJwt;
const User = require("../models/User");
const Customer = require("../models/Customer");
const { JWT_SECRETS } = require("./jwt");

const initializePassport = (passport) => {
  // Super Admin JWT Strategy
  passport.use(
    "jwt-admin",
    new JwtStrategy(
      {
        jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
        secretOrKey: JWT_SECRETS.SUPER_ADMIN,
      },
      async (jwtPayload, done) => {
        try {
          const user = await User.findById(jwtPayload.id).select("-passwordHash");
          if (!user || !user.isActive) {
            return done(null, false);
          }
          return done(null, user);
        } catch (error) {
          return done(error, false);
        }
      },
    ),
  );

  // Manager / Cashier Staff JWT Strategy
  passport.use(
    "jwt-staff",
    new JwtStrategy(
      {
        jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
        secretOrKey: JWT_SECRETS.MANAGER,
      },
      async (jwtPayload, done) => {
        try {
          const user = await User.findById(jwtPayload.id).select("-passwordHash");
          if (!user || !user.isActive) {
            return done(null, false);
          }
          return done(null, user);
        } catch (error) {
          return done(error, false);
        }
      },
    ),
  );

  // Customer JWT Strategy
  passport.use(
    "jwt-customer",
    new JwtStrategy(
      {
        jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
        secretOrKey: JWT_SECRETS.CUSTOMER,
      },
      async (jwtPayload, done) => {
        try {
          const customer = await Customer.findById(jwtPayload.id).select(
            "-passwordHash",
          );
          if (!customer) {
            return done(null, false);
          }
          return done(null, customer);
        } catch (error) {
          return done(error, false);
        }
      },
    ),
  );
};

module.exports = initializePassport;
