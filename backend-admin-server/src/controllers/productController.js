const Product = require("../models/Product");
const Category = require("../models/Category");
const Expense = require("../models/Expense");
const Setting = require("../models/Setting");
const {
  emitProductUpdated,
  emitProductCreated,
  emitProductDeleted,
  emitStockChanged,
} = require("../sockets");
const { recordAudit } = require("./userController");
const {
  isCloudinaryConfigured,
  cloudinaryUpload,
  cloudinaryUploadUrl,
  extractCloudinaryPublicId,
  removeCloudinaryImage,
} = require("../config/cloudinary");

const uploadProductImage = async (req, res) => {
  try {
    if (!isCloudinaryConfigured()) {
      return res.status(500).json({
        success: false,
        message: "Cloudinary is not configured on the server",
      });
    }

    const file = req.files?.image;
    const dataUriOrUrl = req.body?.image;

    let result;
    if (file) {
      if (!file.mimetype?.startsWith("image/")) {
        return res.status(400).json({
          success: false,
          message: "Only image files are allowed",
        });
      }
      result = await cloudinaryUpload(file, {
        folder: "concept_eyewear/products",
      });
    } else if (dataUriOrUrl && String(dataUriOrUrl).startsWith("data:image/")) {
      result = await cloudinaryUploadUrl(dataUriOrUrl, {
        folder: "concept_eyewear/products",
      });
    } else {
      return res.status(400).json({
        success: false,
        message: "Please provide an image file to upload",
      });
    }

    return res.json({
      success: true,
      url: result.secure_url,
      publicId: result.public_id,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message || "Failed to upload image",
    });
  }
};

const normalizeProductImages = async (images) => {
  if (!Array.isArray(images) || !isCloudinaryConfigured()) return images;
  const result = [];
  for (const img of images) {
    if (typeof img === "string" && img.startsWith("data:image/")) {
      const uploaded = await cloudinaryUploadUrl(img, {
        folder: "concept_eyewear/products",
      });
      result.push(uploaded.secure_url);
    } else if (img) {
      result.push(img);
    }
  }
  return result;
};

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
      taxPercentage: taxPercentage !== undefined ? Number(taxPercentage) : 0,
    });

    return res.status(201).json({ success: true, category });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

const updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, domainType, taxPercentage, description } = req.body;
    const category = await Category.findById(id);
    if (!category) {
      return res.status(404).json({ success: false, message: "Category not found" });
    }

    if (name !== undefined && name.trim()) {
      category.name = name.trim();
      category.slug = name
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
    }
    if (domainType && ["OPTICAL", "RMS"].includes(domainType)) {
      category.domainType = domainType;
    }
    if (taxPercentage !== undefined) {
      category.taxPercentage = Number(taxPercentage);
    }
    if (description !== undefined) {
      category.description = description;
    }

    await category.save();

    await recordAudit({
      actor: req.user,
      action: "UPDATE_CATEGORY",
      targetType: "CATEGORY",
      targetId: category._id,
      details: { name: category.name, domainType: category.domainType },
    });

    return res.json({ success: true, category });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const inUseCount = await Product.countDocuments({ categoryId: id });
    if (inUseCount > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete category — ${inUseCount} product(s) still use it.`,
      });
    }
    const deleted = await Category.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: "Category not found" });
    }
    return res.json({ success: true, message: "Category deleted" });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

const ATTR_SETTING_MAP = {
  brand: "customBrands",
  frameShape: "customFrameShapes",
  material: "customMaterials",
};

const getOrCreateSettingDoc = async () => {
  let setting = await Setting.findOne();
  if (!setting) {
    setting = await Setting.create({});
  }
  return setting;
};

const getProductAttributes = async (req, res) => {
  try {
    const [setting, products] = await Promise.all([
      getOrCreateSettingDoc(),
      Product.find({}).select("brand opticalSpecs.frameShape opticalSpecs.material"),
    ]);

    const collect = (customList, getter) => {
      const map = new Map();
      for (const raw of customList || []) {
        const val = String(raw || "").trim();
        if (!val || val === "N/A") continue;
        if (!map.has(val)) map.set(val, 0);
      }
      for (const p of products) {
        const val = String(getter(p) || "").trim();
        if (!val || val === "N/A") continue;
        map.set(val, (map.get(val) || 0) + 1);
      }
      return [...map.entries()]
        .sort((a, b) => a[0].localeCompare(b[0]))
        .map(([value, count]) => ({ value, count }));
    };

    return res.json({
      success: true,
      brand: collect(setting.customBrands, (p) => p.brand),
      frameShape: collect(
        setting.customFrameShapes,
        (p) => p.opticalSpecs?.frameShape,
      ),
      material: collect(
        setting.customMaterials,
        (p) => p.opticalSpecs?.material,
      ),
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

const addProductAttribute = async (req, res) => {
  try {
    const { attribute, value } = req.body;
    const settingKey = ATTR_SETTING_MAP[attribute];
    if (!settingKey) {
      return res.status(400).json({
        success: false,
        message: "Attribute must be brand, frameShape, or material",
      });
    }

    const cleanVal = String(value || "").trim();
    if (!cleanVal) {
      return res.status(400).json({
        success: false,
        message: "Value is required",
      });
    }

    const setting = await getOrCreateSettingDoc();
    const list = Array.isArray(setting[settingKey]) ? setting[settingKey] : [];
    const exists = list.some(
      (item) => String(item).toLowerCase() === cleanVal.toLowerCase(),
    );
    if (!exists) {
      setting[settingKey] = [...list, cleanVal];
      await setting.save();
    }

    await recordAudit({
      actor: req.user,
      action: "ADD_ATTRIBUTE",
      targetType: "SETTING",
      targetId: setting._id,
      details: { attribute, value: cleanVal },
    });

    return res.status(201).json({
      success: true,
      attribute,
      value: cleanVal,
      alreadyExisted: exists,
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

const deleteProductAttribute = async (req, res) => {
  try {
    const { attribute, value } = req.body;
    const FIELD_MAP = {
      brand: "brand",
      frameShape: "opticalSpecs.frameShape",
      material: "opticalSpecs.material",
    };
    const settingKey = ATTR_SETTING_MAP[attribute];
    const dbField = FIELD_MAP[attribute];
    if (!settingKey || !dbField) {
      return res.status(400).json({
        success: false,
        message: "Attribute must be brand, frameShape, or material",
      });
    }

    const cleanVal = String(value || "").trim();
    const inUseCount = await Product.countDocuments({ [dbField]: cleanVal });
    if (inUseCount > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete "${cleanVal}" — ${inUseCount} product(s) still use it.`,
      });
    }

    const setting = await getOrCreateSettingDoc();
    setting[settingKey] = (setting[settingKey] || []).filter(
      (item) => String(item).trim() !== cleanVal,
    );
    await setting.save();

    return res.json({ success: true, message: `"${cleanVal}" removed` });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

const renameProductAttribute = async (req, res) => {
  try {
    const { attribute, oldValue, newValue } = req.body;
    const FIELD_MAP = {
      brand: "brand",
      frameShape: "opticalSpecs.frameShape",
      material: "opticalSpecs.material",
    };

    const dbField = FIELD_MAP[attribute];
    const settingKey = ATTR_SETTING_MAP[attribute];
    if (!dbField || !settingKey) {
      return res.status(400).json({
        success: false,
        message: "Attribute must be brand, frameShape, or material",
      });
    }

    const fromVal = String(oldValue || "").trim();
    const toVal = String(newValue || "").trim();
    if (!fromVal || !toVal) {
      return res.status(400).json({
        success: false,
        message: "Both current value and new value are required",
      });
    }

    const result = await Product.updateMany(
      { [dbField]: fromVal },
      { $set: { [dbField]: toVal } },
    );

    const setting = await getOrCreateSettingDoc();
    const list = Array.isArray(setting[settingKey]) ? setting[settingKey] : [];
    const nextList = list.map((item) =>
      String(item).trim() === fromVal ? toVal : item,
    );
    if (!nextList.some((item) => String(item).trim().toLowerCase() === toVal.toLowerCase())) {
      nextList.push(toVal);
    }
    setting[settingKey] = [...new Set(nextList)];
    await setting.save();

    const updatedProducts = await Product.find({ [dbField]: toVal }).populate(
      "categoryId",
      "name slug domainType taxPercentage",
    );
    for (const prod of updatedProducts) {
      emitProductUpdated(prod);
    }

    await recordAudit({
      actor: req.user,
      action: "RENAME_ATTRIBUTE",
      targetType: "PRODUCT",
      details: {
        attribute,
        from: fromVal,
        to: toVal,
        updatedCount: result.modifiedCount || 0,
      },
    });

    return res.json({
      success: true,
      updatedCount: result.modifiedCount || 0,
    });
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

const syncVariantStockTotal = (payload) => {
  if (!Array.isArray(payload.colorVariants) || payload.colorVariants.length === 0) {
    return;
  }
  const hasPerVariantStock = payload.colorVariants.some(
    (v) => v.stockQuantity !== null && v.stockQuantity !== undefined && v.stockQuantity !== "",
  );
  if (hasPerVariantStock) {
    payload.colorVariants = payload.colorVariants.map((v) => ({
      ...v,
      stockQuantity:
        v.stockQuantity !== null && v.stockQuantity !== undefined && v.stockQuantity !== ""
          ? Math.max(0, Number(v.stockQuantity))
          : 0,
      priceOverride:
        v.priceOverride !== null && v.priceOverride !== undefined && v.priceOverride !== ""
          ? Math.max(0, Number(v.priceOverride))
          : null,
    }));
    payload.stockQuantity = payload.colorVariants.reduce(
      (sum, v) => sum + Number(v.stockQuantity || 0),
      0,
    );
  }
};

const createProduct = async (req, res) => {
  try {
    const { recordStockExpense, ...productData } = req.body;
    if (Array.isArray(productData.images)) {
      productData.images = await normalizeProductImages(productData.images);
    }
    syncVariantStockTotal(productData);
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

    if (Array.isArray(updatePayload.images)) {
      updatePayload.images = await normalizeProductImages(updatePayload.images);
    }
    syncVariantStockTotal(updatePayload);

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

    // Remove associated Cloudinary images cleanly (best-effort)
    if (isCloudinaryConfigured()) {
      const urls = [
        ...(Array.isArray(deleted.images) ? deleted.images : []),
        ...(Array.isArray(deleted.colorVariants)
          ? deleted.colorVariants.flatMap((v) => [v?.imageFront, v?.imageSide])
          : []),
      ].filter(Boolean);

      const publicIds = [
        ...new Set(urls.map(extractCloudinaryPublicId).filter(Boolean)),
      ];

      await Promise.allSettled(
        publicIds.map((pid) => removeCloudinaryImage(pid)),
      );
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
  updateCategory,
  deleteCategory,
  getProductAttributes,
  addProductAttribute,
  deleteProductAttribute,
  renameProductAttribute,
  getProducts,
  getProductById,
  uploadProductImage,
  createProduct,
  updateProduct,
  bulkUpdatePrices,
  deleteProduct,
};
