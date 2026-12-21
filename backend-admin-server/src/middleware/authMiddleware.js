const passport = require("passport");

const runMiddleware = (middleware) => (req, res) =>
  new Promise((resolve, reject) => {
    middleware(req, res, (err) => {
      if (err) return reject(err);
      resolve();
    });
  });

const authenticateStrategy = (strategy, reqKey) => (req, res, next) => {
  passport.authenticate(strategy, { session: false }, (err, user) => {
    if (err) return next(err);
    if (!user) return next(new Error(`unauthorized_${reqKey}`));
    req[reqKey] = user;
    return next();
  })(req, res, next);
};

const requireStaffRole =
  (allowedRoles = ["SUPER_ADMIN", "MANAGER", "CASHIER"]) =>
  async (req, res, next) => {
    const strategies = [
      { strategy: "jwt-admin", key: "user" },
      { strategy: "jwt-staff", key: "user" },
    ];

    for (const s of strategies) {
      try {
        await runMiddleware(authenticateStrategy(s.strategy, s.key))(req, res);
        if (req.user && allowedRoles.includes(req.user.role)) {
          return next();
        }
        return res.status(403).json({
          success: false,
          message: `Forbidden: requires role ${allowedRoles.join(" or ")}`,
        });
      } catch {
        // Try next strategy
      }
    }

    return res.status(401).json({
      success: false,
      message: "Unauthorized: Staff authentication required",
    });
  };

const requireCustomer = async (req, res, next) => {
  try {
    await runMiddleware(authenticateStrategy("jwt-customer", "customer"))(
      req,
      res,
    );
    return next();
  } catch {
    return res.status(401).json({
      success: false,
      message: "Unauthorized: Customer authentication required",
    });
  }
};

const optionalCustomer = async (req, res, next) => {
  try {
    await runMiddleware(authenticateStrategy("jwt-customer", "customer"))(
      req,
      res,
    );
  } catch {
    req.customer = null;
  }
  return next();
};

module.exports = {
  requireStaffRole,
  requireCustomer,
  optionalCustomer,
};
