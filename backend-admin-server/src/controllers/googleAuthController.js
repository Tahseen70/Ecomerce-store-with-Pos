const bcrypt = require("bcryptjs");
const Customer = require("../models/Customer");
const Order = require("../models/Order");
const Review = require("../models/Review");
const { verifyGoogleIdToken } = require("../config/googleAuth");
const { signCustomerToken } = require("../config/jwt");

const googleAuthCustomer = async (req, res) => {
  try {
    const { token, credential } = req.body;
    const idToken = token || credential;
    if (!idToken) {
      return res
        .status(400)
        .json({ success: false, message: "Google ID token is required" });
    }

    const payload = await verifyGoogleIdToken(idToken);
    const { sub: googleId, name, email, picture } = payload;

    let customer = await Customer.findOne({
      $or: [{ googleId }, { email: email.toLowerCase() }],
    });

    if (!customer) {
      customer = await Customer.create({
        email: email.toLowerCase(),
        name: name || email.split("@")[0],
        googleId,
        avatarUrl: picture || "",
        authProvider: "GOOGLE",
      });
    } else if (!customer.googleId) {
      customer.googleId = googleId;
      if (!customer.avatarUrl && picture) customer.avatarUrl = picture;
      await customer.save();
    }

    const jwtToken = signCustomerToken(customer);
    const safeCustomer = customer.toObject();
    delete safeCustomer.passwordHash;

    return res.json({
      success: true,
      token: jwtToken,
      customer: safeCustomer,
    });
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: `Google authentication failed: ${err.message}`,
    });
  }
};

const registerCustomer = async (req, res) => {
  try {
    const { name, email, password, phoneNumber } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email, and password are required",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await Customer.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists",
      });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const customer = await Customer.create({
      name: name.trim(),
      email: normalizedEmail,
      phoneNumber: phoneNumber || "",
      passwordHash,
      authProvider: "LOCAL",
    });

    const token = signCustomerToken(customer);
    const safeCustomer = customer.toObject();
    delete safeCustomer.passwordHash;

    return res.status(201).json({
      success: true,
      token,
      customer: safeCustomer,
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

const loginCustomer = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res
        .status(400)
        .json({ success: false, message: "Email and password are required" });
    }

    const customer = await Customer.findOne({
      email: email.trim().toLowerCase(),
    });
    if (!customer) {
      return res
        .status(401)
        .json({ success: false, message: "Invalid email or password" });
    }

    if (customer.authProvider === "GOOGLE" && !customer.passwordHash) {
      return res.status(400).json({
        success: false,
        message: "This account uses Google Sign-In. Please continue with Google.",
      });
    }

    const isMatch = await bcrypt.compare(password, customer.passwordHash);
    if (!isMatch) {
      return res
        .status(401)
        .json({ success: false, message: "Invalid email or password" });
    }

    const token = signCustomerToken(customer);
    const safeCustomer = customer.toObject();
    delete safeCustomer.passwordHash;

    return res.json({
      success: true,
      token,
      customer: safeCustomer,
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

const getCustomerProfile = async (req, res) => {
  try {
    const orderQuery = [{ customerId: req.customer._id }];
    if (req.customer.email) {
      const escapedEmail = String(req.customer.email)
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      orderQuery.push({
        "customerDetails.email": new RegExp(`^${escapedEmail}$`, "i"),
      });
    }

    const [orders, myReviews] = await Promise.all([
      Order.find({ $or: orderQuery })
        .sort({ createdAt: -1 })
        .limit(50),
      Review.find({ customerId: req.customer._id }).select("orderId rating comment"),
    ]);
    return res.json({
      success: true,
      customer: req.customer,
      orders,
      reviewedOrderIds: myReviews.map((r) => String(r.orderId)),
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

const updateCustomerProfile = async (req, res) => {
  try {
    const { name, phoneNumber, savedPrescription, savedAddress, removePrescriptionId, removeAddressId } = req.body;
    const customer = await Customer.findById(req.customer._id);
    if (!customer) {
      return res.status(404).json({ success: false, message: "Customer not found" });
    }

    if (name) customer.name = name.trim();
    if (phoneNumber !== undefined) customer.phoneNumber = phoneNumber;

    if (savedPrescription) {
      customer.savedPrescriptions.push(savedPrescription);
    }
    if (removePrescriptionId) {
      customer.savedPrescriptions = customer.savedPrescriptions.filter(
        (p) => String(p._id) !== String(removePrescriptionId),
      );
    }

    if (savedAddress) {
      if (savedAddress.isDefault) {
        customer.savedAddresses.forEach((a) => {
          a.isDefault = false;
        });
      }
      customer.savedAddresses.push(savedAddress);
    }
    if (removeAddressId) {
      customer.savedAddresses = customer.savedAddresses.filter(
        (a) => String(a._id) !== String(removeAddressId),
      );
    }

    await customer.save();
    const safeCustomer = customer.toObject();
    delete safeCustomer.passwordHash;

    return res.json({ success: true, customer: safeCustomer });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = {
  googleAuthCustomer,
  registerCustomer,
  loginCustomer,
  getCustomerProfile,
  updateCustomerProfile,
};
