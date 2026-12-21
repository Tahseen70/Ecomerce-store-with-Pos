const jwt = require("jsonwebtoken");

const JWT_SECRETS = {
  SUPER_ADMIN: process.env.JWT_SECRET_ADMIN || "rms_optician_admin_secret_dev_key_2026",
  MANAGER: process.env.JWT_SECRET_STAFF || "rms_optician_staff_secret_dev_key_2026",
  CASHIER: process.env.JWT_SECRET_STAFF || "rms_optician_staff_secret_dev_key_2026",
  ADMIN_ALL: process.env.JWT_SECRET_ADMIN || "rms_optician_admin_secret_dev_key_2026",
  CUSTOMER: process.env.JWT_SECRET_CUSTOMER || "rms_optician_customer_secret_dev_key_2026",
};

const signStaffToken = (user) => {
  const secret =
    user.role === "SUPER_ADMIN" ? JWT_SECRETS.SUPER_ADMIN : JWT_SECRETS.MANAGER;
  return jwt.sign(
    {
      id: user._id,
      role: user.role,
      username: user.username,
      type: "staff",
    },
    secret,
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" },
  );
};

const signCustomerToken = (customer) => {
  return jwt.sign(
    {
      id: customer._id,
      email: customer.email,
      type: "customer",
    },
    JWT_SECRETS.CUSTOMER,
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" },
  );
};

const verifyTokenForRole = (token, type = "staff") => {
  if (!token) return null;
  const secretsToTry =
    type === "customer"
      ? [JWT_SECRETS.CUSTOMER]
      : [JWT_SECRETS.SUPER_ADMIN, JWT_SECRETS.MANAGER];

  for (const secret of secretsToTry) {
    try {
      return jwt.verify(token, secret);
    } catch {
      // try next secret
    }
  }
  return null;
};

module.exports = {
  JWT_SECRETS,
  signStaffToken,
  signCustomerToken,
  verifyTokenForRole,
};
