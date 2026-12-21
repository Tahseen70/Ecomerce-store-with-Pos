const Setting = require("../models/Setting");
const { getIO } = require("../config/socket");
const { recordAudit } = require("./userController");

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
      tagline: "Precision Optics & Studio Café — Pakistan",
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
