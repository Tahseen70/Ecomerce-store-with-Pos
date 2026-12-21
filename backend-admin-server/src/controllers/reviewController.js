const Review = require("../models/Review");
const Order = require("../models/Order");
const { getIO } = require("../config/socket");
const { recordAudit } = require("./userController");

const broadcastReviewsChanged = () => {
  try {
    const io = getIO();
    io.to("catalog_sync").emit("REVIEWS_UPDATED", { timestamp: Date.now() });
  } catch {
    // socket optional
  }
};

const getFeaturedReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ isFeatured: true })
      .sort({ createdAt: -1 })
      .limit(12);
    return res.json({ success: true, reviews });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

const getAllReviewsAdmin = async (req, res) => {
  try {
    const reviews = await Review.find().sort({ createdAt: -1 });
    return res.json({ success: true, reviews });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

const createCustomerReview = async (req, res) => {
  try {
    const { orderId, rating, title, comment, customerCity } = req.body;
    if (!orderId || !rating || !comment || !comment.trim()) {
      return res.status(400).json({
        success: false,
        message: "Order, star rating, and feedback comment are required",
      });
    }

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }

    if (String(order.customerId) !== String(req.customer._id)) {
      return res.status(403).json({
        success: false,
        message: "You can only review your own orders",
      });
    }

    if (order.orderStatus !== "COMPLETED") {
      return res.status(400).json({
        success: false,
        message: "Feedback can only be submitted after the order is COMPLETED",
      });
    }

    const existing = await Review.findOne({ orderId: order._id });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: "You have already submitted feedback for this order",
      });
    }

    const review = await Review.create({
      orderId: order._id,
      orderNumber: order.orderNumber,
      customerId: req.customer._id,
      customerName: req.customer.name,
      customerCity:
        customerCity || order.customerDetails?.address?.city || "Pakistan",
      rating: Math.min(5, Math.max(1, Number(rating))),
      title: (title || "").trim(),
      comment: comment.trim(),
      productNames: (order.items || []).map((i) => i.nameSnapshot),
      isFeatured: false,
    });

    broadcastReviewsChanged();

    return res.status(201).json({ success: true, review });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

const toggleFeatureReview = async (req, res) => {
  try {
    const { id } = req.params;
    const { isFeatured } = req.body;

    const review = await Review.findById(id);
    if (!review) {
      return res.status(404).json({ success: false, message: "Review not found" });
    }

    review.isFeatured =
      typeof isFeatured === "boolean" ? isFeatured : !review.isFeatured;
    await review.save();

    broadcastReviewsChanged();
    await recordAudit({
      actor: req.user,
      action: review.isFeatured ? "FEATURE_REVIEW" : "UNFEATURE_REVIEW",
      targetType: "REVIEW",
      targetId: review._id,
      details: { orderNumber: review.orderNumber },
    });

    return res.json({ success: true, review });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

const deleteReview = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Review.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: "Review not found" });
    }

    broadcastReviewsChanged();
    await recordAudit({
      actor: req.user,
      action: "DELETE_REVIEW",
      targetType: "REVIEW",
      targetId: id,
      details: { customerName: deleted.customerName, orderNumber: deleted.orderNumber },
    });

    return res.json({ success: true, message: "Review removed" });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = {
  getFeaturedReviews,
  getAllReviewsAdmin,
  createCustomerReview,
  toggleFeatureReview,
  deleteReview,
};
