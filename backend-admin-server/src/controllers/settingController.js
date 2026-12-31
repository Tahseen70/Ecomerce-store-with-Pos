const Setting = require("../models/Setting");
const { getIO } = require("../config/socket");
const { recordAudit } = require("./userController");
const {
  isCloudinaryConfigured,
  cloudinaryUpload,
  cloudinaryUploadUrl,
  removeCloudinaryImage,
} = require("../config/cloudinary");

const CURRENCY_MAP = {
  PKR: { currencyCode: "PKR", currencySymbol: "Rs.", countryName: "Pakistan", countryCode: "PK", utcOffset: 5 },
  USD: { currencyCode: "USD", currencySymbol: "$", countryName: "United States", countryCode: "US", utcOffset: -5 },
  GBP: { currencyCode: "GBP", currencySymbol: "£", countryName: "United Kingdom", countryCode: "GB", utcOffset: 0 },
  EUR: { currencyCode: "EUR", currencySymbol: "€", countryName: "European Union", countryCode: "EU", utcOffset: 1 },
  AED: { currencyCode: "AED", currencySymbol: "AED", countryName: "United Arab Emirates", countryCode: "AE", utcOffset: 4 },
  SAR: { currencyCode: "SAR", currencySymbol: "SAR", countryName: "Saudi Arabia", countryCode: "SA", utcOffset: 3 },
};

const getOrCreateSetting = async () => {
  let setting = await Setting.findOne();
  if (!setting) {
    setting = await Setting.create({
      storeName: "Concept Eyewear",
      tagline: "Precision Optics, Glasses & Lenses — Pakistan",
      storeAddress: "F-7 Markaz, Jinnah Super, Islamabad, Pakistan",
      storePhone: "+92 51 111 234 567",
      whatsappNumber: "+92 339 9234 567",
      currencyCode: "PKR",
      currencySymbol: "Rs.",
      countryName: "Pakistan",
      countryCode: "PK",
      utcOffset: 5,
    });
  }
  return setting;
};

const getSettings = async (req, res) => {
  try {
    const setting = await getOrCreateSetting();
    return res.json({
      success: true,
      setting,
      supportedCurrencies: Object.values(CURRENCY_MAP),
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

const updateSettings = async (req, res) => {
  try {
    const setting = await getOrCreateSetting();
    const {
      storeName,
      tagline,
      storeAddress,
      storePhone,
      whatsappNumber,
      taxId,
      currencyCode,
      currencySymbol,
      googleMapsUrl,
      googleRating,
      googleReviewCount,
      advancePaymentPercent,
      bankName,
      bankAccountTitle,
      bankAccountNumber,
      bankIban,
      bankBranch,
      bankQrImage,
      paymentInstructions,
      taxEnabled,
      taxCashPercent,
      taxCardPercent,
      taxTransferPercent,
    } = req.body;

    if (storeName !== undefined) setting.storeName = storeName;
    if (tagline !== undefined) setting.tagline = tagline;
    if (storeAddress !== undefined) setting.storeAddress = storeAddress;
    if (storePhone !== undefined) setting.storePhone = storePhone;
    if (whatsappNumber !== undefined) setting.whatsappNumber = whatsappNumber;
    if (taxId !== undefined) setting.taxId = taxId;
    if (googleMapsUrl !== undefined) setting.googleMapsUrl = googleMapsUrl;
    if (googleRating !== undefined) setting.googleRating = googleRating;
    if (googleReviewCount !== undefined)
      setting.googleReviewCount = googleReviewCount;

    if (advancePaymentPercent !== undefined) {
      const pct = Number(advancePaymentPercent);
      if (Number.isNaN(pct) || pct < 0 || pct > 100) {
        return res.status(400).json({
          success: false,
          message: "Advance payment percentage must be between 0 and 100",
        });
      }
      setting.advancePaymentPercent = Math.round(pct);
    }
    if (bankName !== undefined) setting.bankName = bankName;
    if (bankAccountTitle !== undefined)
      setting.bankAccountTitle = bankAccountTitle;
    if (bankAccountNumber !== undefined)
      setting.bankAccountNumber = bankAccountNumber;
    if (bankIban !== undefined) setting.bankIban = bankIban;
    if (bankBranch !== undefined) setting.bankBranch = bankBranch;

    // Support direct multipart upload (req.files.qrImage) or base64 data URI / URL in bankQrImage
    if (req.files?.qrImage && isCloudinaryConfigured()) {
      const oldPublicId = setting.bankQrPublicId;
      const result = await cloudinaryUpload(req.files.qrImage, {
        folder: "concept_eyewear/payment_qr",
      });
      setting.bankQrImage = result.secure_url;
      setting.bankQrPublicId = result.public_id;
      if (oldPublicId) {
        await removeCloudinaryImage(oldPublicId).catch(() => {});
      }
    } else if (bankQrImage !== undefined) {
      const oldPublicId = setting.bankQrPublicId;
      if (!bankQrImage) {
        setting.bankQrImage = "";
        setting.bankQrPublicId = "";
        if (oldPublicId && isCloudinaryConfigured()) {
          await removeCloudinaryImage(oldPublicId).catch(() => {});
        }
      } else if (
        String(bankQrImage).startsWith("data:image/") &&
        isCloudinaryConfigured()
      ) {
        const result = await cloudinaryUploadUrl(bankQrImage, {
          folder: "concept_eyewear/payment_qr",
        });
        setting.bankQrImage = result.secure_url;
        setting.bankQrPublicId = result.public_id;
        if (oldPublicId) {
          await removeCloudinaryImage(oldPublicId).catch(() => {});
        }
      } else {
        setting.bankQrImage = bankQrImage;
      }
    }

    if (paymentInstructions !== undefined)
      setting.paymentInstructions = paymentInstructions;

    if (taxEnabled !== undefined) setting.taxEnabled = Boolean(taxEnabled);
    if (taxCashPercent !== undefined) {
      const v = Number(taxCashPercent);
      setting.taxCashPercent = Number.isNaN(v) ? 0 : Math.min(100, Math.max(0, v));
    }
    if (taxCardPercent !== undefined) {
      const v = Number(taxCardPercent);
      setting.taxCardPercent = Number.isNaN(v) ? 0 : Math.min(100, Math.max(0, v));
    }
    if (taxTransferPercent !== undefined) {
      const v = Number(taxTransferPercent);
      setting.taxTransferPercent = Number.isNaN(v) ? 0 : Math.min(100, Math.max(0, v));
    }

    if (currencyCode && CURRENCY_MAP[currencyCode]) {
      const preset = CURRENCY_MAP[currencyCode];
      setting.currencyCode = preset.currencyCode;
      setting.currencySymbol = currencySymbol || preset.currencySymbol;
      setting.countryName = preset.countryName;
      setting.countryCode = preset.countryCode;
      setting.utcOffset = preset.utcOffset;
    } else if (currencySymbol !== undefined) {
      setting.currencySymbol = currencySymbol;
    }

    await setting.save();

    try {
      const io = getIO();
      io.to("catalog_sync").emit("SETTINGS_UPDATED", {
        setting,
        timestamp: Date.now(),
      });
    } catch {
      // socket optional
    }

    await recordAudit({
      actor: req.user,
      action: "UPDATE_SETTINGS",
      targetType: "SETTING",
      targetId: setting._id,
      details: {
        storeName: setting.storeName,
        currencyCode: setting.currencyCode,
        currencySymbol: setting.currencySymbol,
      },
    });

    return res.json({ success: true, setting });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = {
  getOrCreateSetting,
  getSettings,
  updateSettings,
  CURRENCY_MAP,
};
