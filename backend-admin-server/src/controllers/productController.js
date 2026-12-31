const Product = require("../models/Product");
const Category = require("../models/Category");
const Expense = require("../models/Expense");
const {
  emitProductUpdated,
  emitProductCreated,
  emitProductDeleted,
  emitStockChanged,
} = require("../sockets");
const { recordAudit } = require("./userController");

const getCategories = async (req, res) => {
  try {
    const { domainType } = req.query;
    const filter = { isActive: true };
    if (domainType) filter.domainType = domainType;
    const categories = await Category.find(filter)
      .populate("parentCategory", "name slug")
      .sort({ name: 1 });
    return res.json({ success: true, categories });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

const createCategory = async (req, res) => {
  try {
    const { name, slug, domainType, parentCategory, description, taxPercentage } =
      req.body;
    const generatedSlug =
      slug ||
      name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");

    const category = await Category.create({
      name,
      slug: generatedSlug,
      domainType: domainType || "OPTICAL",
      parentCategory: parentCategory || null,
      description: description || "",
      taxPercentage: taxPercentage !== undefined ? Number(taxPercentage) : 10,
    });

    return res.status(201).json({ success: true, category });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

const getProducts = async (req, res) => {
  try {
    const {
      domainType,
      categoryId,
      brand,
      frameShape,
      material,
      rimType,
      inStockOnly,
      search,
      minPrice,
      maxPrice,
      includeInactive,
      page = 1,
      limit = 100,
    } = req.query;

    const filter = {};
    if (includeInactive !== "true") {
      filter.isActive = true;
    }
    if (domainType && domainType !== "ALL") filter.domainType = domainType;
    if (categoryId && categoryId !== "ALL") filter.categoryId = categoryId;
    if (brand && brand !== "ALL") filter.brand = new RegExp(brand, "i");
    if (frameShape && frameShape !== "ALL")
      filter["opticalSpecs.frameShape"] = frameShape;
    if (material && material !== "ALL")
      filter["opticalSpecs.material"] = material;
    if (rimType && rimType !== "ALL") filter["opticalSpecs.rimType"] = rimType;
    if (inStockOnly === "true") filter.stockQuantity = { $gt: 0 };

    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.basePrice = {};
      if (minPrice !== undefined && minPrice !== "")
        filter.basePrice.$gte = Number(minPrice);
      if (maxPrice !== undefined && maxPrice !== "")
        filter.basePrice.$lte = Number(maxPrice);
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), "i");
      filter.$or = [
        { name: regex },
        { sku: regex },
        { barcode: regex },
        { brand: regex },
        { description: regex },
      ];
    }

    const skip = (Number(page) - 1) * Number(limit);
    const [products, total] = await Promise.all([
      Product.find(filter)
        .populate("categoryId", "name slug domainType taxPercentage")
        .sort({ updatedAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Product.countDocuments(filter),
    ]);

    return res.json({
      success: true,
      products,
      total,
      page: Number(page),
      totalPages: Math.ceil(total / Number(limit)),
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate(
      "categoryId",
      "name slug domainType taxPercentage",
    );
    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }
    return res.json({ success: true, product });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

const createProduct = async (req, res) => {
  try {
    const { recordStockExpense, ...productData } = req.body;
    const product = await Product.create(productData);
    const populated = await Product.findById(product._id).populate(
      "categoryId",
      "name slug domainType taxPercentage",
    );

    const qty = Number(populated.stockQuantity || 0);
    const unitCost = Number(populated.costPrice || 0);
    if (qty > 0 && unitCost > 0 && recordStockExpense !== false) {
      await Expense.create({
        title: `Initial Stock: ${populated.name} (+${qty} units)`,
        category: "STOCK_PURCHASE",
        amount: Math.round(qty * unitCost * 100) / 100,
        productId: populated._id,
        quantityAdded: qty,
        note: `SKU ${populated.sku} @ Rs. ${unitCost}/unit`,
        createdBy: req.user?._id || null,
        createdByName: req.user?.fullName || req.user?.username || "",
      });
    }

    emitProductCreated(populated);
    await recordAudit({
      actor: req.user,
      action: "CREATE_PRODUCT",
      targetType: "PRODUCT",
      targetId: populated._id,
      details: { sku: populated.sku, name: populated.name },
    });

    return res.status(201).json({ success: true, product: populated });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const existing = await Product.findById(id);
    if (!existing) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    const {
      recordStockExpense,
      purchaseUnitCost,
      stockPurchaseTotal,
      ...updatePayload
    } = req.body;

    const previousStock = Number(existing.stockQuantity || 0);
    const nextStock =
      updatePayload.stockQuantity !== undefined
        ? Number(updatePayload.stockQuantity)
        : previousStock;
    const stockAdded = nextStock - previousStock;

    if (stockAdded > 0 && purchaseUnitCost !== undefined && updatePayload.costPrice === undefined) {
      const unitC = Number(purchaseUnitCost || 0);
      const prevTotalVal = previousStock * Number(existing.costPrice || 0);
      const addedVal = stockAdded * unitC;
      if (nextStock > 0) {
        updatePayload.costPrice =
          Math.round(((prevTotalVal + addedVal) / nextStock) * 100) / 100;
      }
    }

    const updated = await Product.findByIdAndUpdate(id, updatePayload, {
      new: true,
      runValidators: true,
    }).populate("categoryId", "name slug domainType taxPercentage");

    if (stockAdded > 0 && recordStockExpense !== false) {
      const effectiveUnitCost =
        purchaseUnitCost !== undefined
          ? Number(purchaseUnitCost)
          : Number(updated.costPrice || existing.costPrice || 0);
      const purchaseAmount =
        stockPurchaseTotal !== undefined
          ? Number(stockPurchaseTotal)
          : Math.round(stockAdded * effectiveUnitCost * 100) / 100;

      if (purchaseAmount > 0) {
        await Expense.create({
          title: `Stock Purchase: ${updated.name} (+${stockAdded} units)`,
          category: "STOCK_PURCHASE",
          amount: purchaseAmount,
          productId: updated._id,
          quantityAdded: stockAdded,
          note: `SKU ${updated.sku} @ Rs. ${effectiveUnitCost}/unit`,
          createdBy: req.user?._id || null,
          createdByName: req.user?.fullName || req.user?.username || "",
        });
      }
    }

    emitProductUpdated(updated);
    if (previousStock !== updated.stockQuantity) {
      emitStockChanged(updated);
    }

    await recordAudit({
      actor: req.user,
      action: "UPDATE_PRODUCT",
      targetType: "PRODUCT",
      targetId: updated._id,
      details: {
        sku: updated.sku,
        basePrice: updated.basePrice,
        salePrice: updated.salePrice,
        stockQuantity: updated.stockQuantity,
      },
    });

    return res.json({ success: true, product: updated });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

const bulkUpdatePrices = async (req, res) => {
  try {
    const { categoryId, brand, adjustmentType, adjustmentValue } = req.body;
    const filter = {};
    if (categoryId && categoryId !== "ALL") filter.categoryId = categoryId;
    if (brand && brand !== "ALL") filter.brand = brand;

    const products = await Product.find(filter);
    const updatedProducts = [];

    for (const prod of products) {
      let newPrice = prod.basePrice;
      if (adjustmentType === "PERCENTAGE") {
        newPrice = Math.max(
          0,
          Math.round(prod.basePrice * (1 + Number(adjustmentValue) / 100) * 100) /
            100,
        );
      } else if (adjustmentType === "FIXED") {
        newPrice = Math.max(
          0,
          Math.round((prod.basePrice + Number(adjustmentValue)) * 100) / 100,
        );
      }
      prod.basePrice = newPrice;
      await prod.save();
      const populated = await Product.findById(prod._id).populate(
        "categoryId",
        "name slug domainType taxPercentage",
      );
      emitProductUpdated(populated);
      updatedProducts.push(populated);
    }

    await recordAudit({
      actor: req.user,
      action: "BULK_PRICE_UPDATE",
      targetType: "PRODUCT",
      details: {
        count: updatedProducts.length,
        adjustmentType,
        adjustmentValue,
      },
    });

    return res.json({
      success: true,
      updatedCount: updatedProducts.length,
      products: updatedProducts,
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

const deleteProduct = async (req, res) => {
  try {
    const deleted = await Product.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }
    emitProductDeleted(req.params.id);
    await recordAudit({
      actor: req.user,
      action: "DELETE_PRODUCT",
      targetType: "PRODUCT",
      targetId: req.params.id,
      details: { sku: deleted.sku },
    });
    return res.json({ success: true, message: "Product deleted" });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = {
  getCategories,
  createCategory,
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  bulkUpdatePrices,
  deleteProduct,
};
