require("dotenv").config();
const bcrypt = require("bcryptjs");
const User = require("./models/User");
const Customer = require("./models/Customer");
const Category = require("./models/Category");
const Product = require("./models/Product");
const Order = require("./models/Order");
const Setting = require("./models/Setting");
const Review = require("./models/Review");

const seedIfEmpty = async () => {
  const settingCount = await Setting.countDocuments();
  if (settingCount === 0) {
    await Setting.create({
      storeName: "Concept Eyewear",
      tagline: "Precision Optics & Studio Café — Pakistan",
      storeAddress: "F-7 Markaz, Jinnah Super, Islamabad, Pakistan",
      storePhone: "+92 51 111 234 567",
      whatsappNumber: "+92 339 9234 567",
      taxId: "NTN-PK-8841209",
      currencyCode: "PKR",
      currencySymbol: "Rs.",
      countryName: "Pakistan",
      countryCode: "PK",
      utcOffset: 5,
    });
  }

  const userCount = await User.countDocuments();
  if (userCount > 0) {
    return;
  }

  console.log("Seeding initial Hybrid RMS & Optician data...");

  const salt = await bcrypt.genSalt(10);
  const adminHash = await bcrypt.hash("admin123", salt);
  const managerHash = await bcrypt.hash("manager123", salt);
  const cashierHash = await bcrypt.hash("cashier123", salt);
  const customerHash = await bcrypt.hash("customer123", salt);

  const [superAdmin, manager, cashier] = await User.create([
    {
      username: "admin",
      fullName: "Elena Vance (Super Admin)",
      email: "admin@atelieroptique.com",
      passwordHash: adminHash,
      role: "SUPER_ADMIN",
      isActive: true,
    },
    {
      username: "manager",
      fullName: "Marcus Sterling (Store Manager)",
      email: "manager@atelieroptique.com",
      passwordHash: managerHash,
      role: "MANAGER",
      isActive: true,
    },
    {
      username: "cashier",
      fullName: "Sofia Chen (Lead Optician / POS)",
      email: "cashier@atelieroptique.com",
      passwordHash: cashierHash,
      role: "CASHIER",
      isActive: true,
    },
  ]);

  const demoCustomer = await Customer.create({
    name: "Julian Mercer",
    email: "julian@example.com",
    phoneNumber: "+1 212 555 0147",
    passwordHash: customerHash,
    authProvider: "LOCAL",
    savedPrescriptions: [
      {
        profileName: "Julian - Everyday Distance",
        odSphere: -2.25,
        odCyl: -0.75,
        odAxis: 85,
        odAdd: 0,
        osSphere: -2.0,
        osCyl: -0.5,
        osAxis: 95,
        osAdd: 0,
        pd: 64,
      },
    ],
    savedAddresses: [
      {
        label: "Manhattan Loft",
        street: "78 Mercer Street, Apt 4B",
        city: "New York",
        state: "NY",
        zip: "10012",
        isDefault: true,
      },
    ],
  });

  const [
    catEyeglasses,
    catSunglasses,
    catContacts,
    catLenses,
    catAccessories,
    catCafe,
  ] = await Category.create([
    {
      name: "Eyeglasses",
      slug: "eyeglasses",
      domainType: "OPTICAL",
      description: "Architectural optical frames crafted in titanium & Italian acetate.",
      taxPercentage: 8.875,
    },
    {
      name: "Sunglasses",
      slug: "sunglasses",
      domainType: "OPTICAL",
      description: "Polarized UV400 sun silhouettes.",
      taxPercentage: 8.875,
    },
    {
      name: "Contact Lenses",
      slug: "contact-lenses",
      domainType: "OPTICAL",
      description: "Daily & monthly breathable hydrogel lenses.",
      taxPercentage: 8.875,
    },
    {
      name: "Optical Lenses",
      slug: "optical-lenses",
      domainType: "OPTICAL",
      description: "Blue-cut, photochromic & high-index prescription lenses.",
      taxPercentage: 8.875,
    },
    {
      name: "Accessories",
      slug: "accessories",
      domainType: "OPTICAL",
      description: "Artisanal leather cases, micro-fiber cloths & lens sprays.",
      taxPercentage: 15,
    },
    {
      name: "In-Store Café",
      slug: "in-store-cafe",
      domainType: "RMS",
      description: "Artisanal espresso bar & patisserie for studio guests.",
      taxPercentage: 15,
    },
  ]);

  const products = await Product.create([
    {
      sku: "OPT-ATL-001",
      barcode: "8901001001",
      name: "Atlas Brushed Titanium",
      brand: "Concept Eyewear",
      description:
        "Featherlight Japanese beta-titanium round frame with sculpted nose pads and balanced temple tips.",
      domainType: "OPTICAL",
      categoryId: catEyeglasses._id,
      basePrice: 14500,
      salePrice: 12500,
      costPrice: 5200,
      taxPercentage: 15,
      stockQuantity: 14,
      lowStockThreshold: 4,
      requiresPrescription: true,
      images: [
        "https://images.unsplash.com/photo-1574258495973-f010dfbb5371?auto=format&fit=crop&w=900&q=80",
        "https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=900&q=80",
      ],
      colorVariants: [
        {
          colorName: "Champagne Gold",
          colorHex: "#C5A059",
          imageFront:
            "https://images.unsplash.com/photo-1574258495973-f010dfbb5371?auto=format&fit=crop&w=900&q=80",
          imageSide:
            "https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=900&q=80",
          skuSuffix: "GLD",
        },
        {
          colorName: "Obsidian Matte",
          colorHex: "#1E2022",
          imageFront:
            "https://images.unsplash.com/photo-1591076482161-42ce6da69f67?auto=format&fit=crop&w=900&q=80",
          imageSide:
            "https://images.unsplash.com/photo-1577803645773-f96470509666?auto=format&fit=crop&w=900&q=80",
          skuSuffix: "BLK",
        },
      ],
      opticalSpecs: {
        frameShape: "Round",
        material: "Titanium",
        rimType: "Full-Rim",
        frameWidth: "Medium",
        lensWidth: 48,
        bridgeWidth: 21,
        templeLength: 145,
      },
    },
    {
      sku: "OPT-VRV-002",
      barcode: "8901001002",
      name: "Verve Mazzucchelli Acetate",
      brand: "Concept Signature",
      description:
        "Hand-beveled Italian cellulose acetate rectangular frame with five-barrel riveted hinges.",
      domainType: "OPTICAL",
      categoryId: catEyeglasses._id,
      basePrice: 11800,
      costPrice: 4100,
      taxPercentage: 15,
      stockQuantity: 9,
      lowStockThreshold: 4,
      requiresPrescription: true,
      images: [
        "https://images.unsplash.com/photo-1591076482161-42ce6da69f67?auto=format&fit=crop&w=900&q=80",
        "https://images.unsplash.com/photo-1574258495973-f010dfbb5371?auto=format&fit=crop&w=900&q=80",
      ],
      colorVariants: [
        {
          colorName: "Havana Tortoise",
          colorHex: "#6F4E37",
          imageFront:
            "https://images.unsplash.com/photo-1591076482161-42ce6da69f67?auto=format&fit=crop&w=900&q=80",
          imageSide:
            "https://images.unsplash.com/photo-1574258495973-f010dfbb5371?auto=format&fit=crop&w=900&q=80",
          skuSuffix: "TOR",
        },
        {
          colorName: "Crystal Sage",
          colorHex: "#6E8B74",
          imageFront:
            "https://images.unsplash.com/photo-1509695507497-903c140c43b0?auto=format&fit=crop&w=900&q=80",
          imageSide:
            "https://images.unsplash.com/photo-1577803645773-f96470509666?auto=format&fit=crop&w=900&q=80",
          skuSuffix: "SAG",
        },
      ],
      opticalSpecs: {
        frameShape: "Rectangle",
        material: "Acetate",
        rimType: "Full-Rim",
        frameWidth: "Wide",
        lensWidth: 52,
        bridgeWidth: 19,
        templeLength: 148,
      },
    },
    {
      sku: "OPT-SLR-003",
      barcode: "8901001003",
      name: "Solaris Aviator Polarized",
      brand: "Concept Eyewear",
      description:
        "Double-bridge architectural aviator sunglasses with CR-39 polarized emerald-tint lenses.",
      domainType: "OPTICAL",
      categoryId: catSunglasses._id,
      basePrice: 13500,
      salePrice: 11200,
      costPrice: 4600,
      taxPercentage: 15,
      stockQuantity: 12,
      lowStockThreshold: 4,
      requiresPrescription: false,
      images: [
        "https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=900&q=80",
        "https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=900&q=80",
      ],
      colorVariants: [
        {
          colorName: "Brushed Brass / Green",
          colorHex: "#B59449",
          imageFront:
            "https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=900&q=80",
          imageSide:
            "https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=900&q=80",
          skuSuffix: "BRS",
        },
        {
          colorName: "Gunmetal / Smoke",
          colorHex: "#4B5563",
          imageFront:
            "https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=900&q=80",
          imageSide:
            "https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=900&q=80",
          skuSuffix: "GUN",
        },
      ],
      opticalSpecs: {
        frameShape: "Aviator",
        material: "Metal",
        rimType: "Full-Rim",
        frameWidth: "Wide",
        lensWidth: 55,
        bridgeWidth: 18,
        templeLength: 145,
      },
    },
    {
      sku: "OPT-MAR-004",
      barcode: "8901001004",
      name: "Marais Sculpted Cat-Eye",
      brand: "Concept Signature",
      description:
        "Uplifted Parisian cat-eye silhouette in warm amber bio-acetate with anti-reflective demo lenses.",
      domainType: "OPTICAL",
      categoryId: catEyeglasses._id,
      basePrice: 12900,
      costPrice: 4400,
      taxPercentage: 15,
      stockQuantity: 3,
      lowStockThreshold: 4,
      requiresPrescription: true,
      images: [
        "https://images.unsplash.com/photo-1577803645773-f96470509666?auto=format&fit=crop&w=900&q=80",
        "https://images.unsplash.com/photo-1509695507497-903c140c43b0?auto=format&fit=crop&w=900&q=80",
      ],
      colorVariants: [
        {
          colorName: "Amber Quartz",
          colorHex: "#D97706",
          imageFront:
            "https://images.unsplash.com/photo-1577803645773-f96470509666?auto=format&fit=crop&w=900&q=80",
          imageSide:
            "https://images.unsplash.com/photo-1509695507497-903c140c43b0?auto=format&fit=crop&w=900&q=80",
          skuSuffix: "AMB",
        },
      ],
      opticalSpecs: {
        frameShape: "Cat-Eye",
        material: "Acetate",
        rimType: "Full-Rim",
        frameWidth: "Medium",
        lensWidth: 50,
        bridgeWidth: 18,
        templeLength: 142,
      },
    },
    {
      sku: "OPT-AER-005",
      barcode: "8901001005",
      name: "Aero Rimless Geometric",
      brand: "Kuroki Lab",
      description:
        "Minimalist rimless hexagonal titanium frame weighing only 11 grams.",
      domainType: "OPTICAL",
      categoryId: catEyeglasses._id,
      basePrice: 16800,
      costPrice: 6200,
      taxPercentage: 15,
      stockQuantity: 7,
      lowStockThreshold: 3,
      requiresPrescription: true,
      images: [
        "https://images.unsplash.com/photo-1509695507497-903c140c43b0?auto=format&fit=crop&w=900&q=80",
      ],
      colorVariants: [
        {
          colorName: "Brushed Silver",
          colorHex: "#94A3B8",
          imageFront:
            "https://images.unsplash.com/photo-1509695507497-903c140c43b0?auto=format&fit=crop&w=900&q=80",
          skuSuffix: "SLV",
        },
      ],
      opticalSpecs: {
        frameShape: "Geometric",
        material: "Titanium",
        rimType: "Rimless",
        frameWidth: "Narrow",
        lensWidth: 49,
        bridgeWidth: 20,
        templeLength: 145,
      },
    },
    {
      sku: "OPT-CLD-006",
      barcode: "8901001006",
      name: "HydraAir Daily Contacts (30-Pack)",
      brand: "OptiPure",
      description:
        "Ultra-breathable silicone hydrogel daily disposable contact lenses with UV blocker.",
      domainType: "OPTICAL",
      categoryId: catContacts._id,
      basePrice: 4800,
      costPrice: 2100,
      taxPercentage: 0,
      stockQuantity: 35,
      lowStockThreshold: 8,
      requiresPrescription: true,
      images: [
        "https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=900&q=80",
      ],
      opticalSpecs: {
        frameShape: "N/A",
        material: "N/A",
        rimType: "N/A",
        frameWidth: "N/A",
      },
    },
    {
      sku: "OPT-BLU-007",
      barcode: "8901001007",
      name: "BlueCut Pro 1.67 Lens Upgrade",
      brand: "Zeiss Lab",
      description:
        "High-index 1.67 lens package with digital blue-light filter & hydrophobic AR coat.",
      domainType: "OPTICAL",
      categoryId: catLenses._id,
      basePrice: 6500,
      costPrice: 2400,
      taxPercentage: 15,
      stockQuantity: 50,
      lowStockThreshold: 10,
      requiresPrescription: false,
      images: [
        "https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=900&q=80",
      ],
      opticalSpecs: {
        frameShape: "N/A",
        material: "N/A",
        rimType: "N/A",
        frameWidth: "N/A",
      },
    },
    {
      sku: "OPT-ACC-008",
      barcode: "8901001008",
      name: "Saddle Leather Eyewear Case",
      brand: "Concept Eyewear",
      description:
        "Hand-stitched vegetable-tanned leather hard case with suede lining and microfiber cloth.",
      domainType: "OPTICAL",
      categoryId: catAccessories._id,
      basePrice: 2200,
      costPrice: 750,
      taxPercentage: 15,
      stockQuantity: 40,
      lowStockThreshold: 8,
      requiresPrescription: false,
      images: [
        "https://images.unsplash.com/photo-1591076482161-42ce6da69f67?auto=format&fit=crop&w=900&q=80",
      ],
      opticalSpecs: {
        frameShape: "N/A",
        material: "N/A",
        rimType: "N/A",
        frameWidth: "N/A",
      },
    },
    {
      sku: "RMS-ESP-101",
      barcode: "8902001001",
      name: "Single-Origin Double Espresso",
      brand: "Concept Café",
      description:
        "Ethiopian Yirgacheffe double ristretto pulled to order while your lenses are fitted.",
      domainType: "RMS",
      categoryId: catCafe._id,
      basePrice: 650,
      costPrice: 140,
      taxPercentage: 15,
      stockQuantity: 120,
      lowStockThreshold: 15,
      requiresPrescription: false,
      images: [
        "https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?auto=format&fit=crop&w=900&q=80",
      ],
      rmsSpecs: {
        prepTimeMins: 3,
        kitchenCategory: "Espresso Bar",
        isPerishable: true,
        modifiers: [
          { name: "Oat Milk", price: 150 },
          { name: "Extra Shot", price: 220 },
          { name: "Vanilla Bean Syrup", price: 100 },
        ],
      },
    },
    {
      sku: "RMS-MAT-102",
      barcode: "8902001002",
      name: "Ceremonial Uji Matcha Latte",
      brand: "Concept Café",
      description:
        "Stone-milled Kyoto matcha whisked with steamed oat or whole milk.",
      domainType: "RMS",
      categoryId: catCafe._id,
      basePrice: 950,
      costPrice: 280,
      taxPercentage: 15,
      stockQuantity: 85,
      lowStockThreshold: 10,
      requiresPrescription: false,
      images: [
        "https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=900&q=80",
      ],
      rmsSpecs: {
        prepTimeMins: 4,
        kitchenCategory: "Tea & Botanicals",
        isPerishable: true,
        modifiers: [
          { name: "Iced", price: 100 },
          { name: "Almond Milk", price: 150 },
        ],
      },
    },
    {
      sku: "RMS-CRO-103",
      barcode: "8902001003",
      name: "Pistachio Pain au Chocolat",
      brand: "Concept Café",
      description:
        "Flaky French butter pastry layered with dark Valrhona chocolate and roasted Bronte pistachio.",
      domainType: "RMS",
      categoryId: catCafe._id,
      basePrice: 850,
      costPrice: 240,
      taxPercentage: 15,
      stockQuantity: 22,
      lowStockThreshold: 5,
      requiresPrescription: false,
      images: [
        "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=900&q=80",
      ],
      rmsSpecs: {
        prepTimeMins: 2,
        kitchenCategory: "Patisserie",
        isPerishable: true,
        modifiers: [{ name: "Warmed", price: 0 }],
      },
    },
  ]);

  // Seed one sample POS order and one sample WEB order for Reports
  await Order.create([
    {
      orderNumber: "POS-100421",
      source: "POS_TERMINAL",
      cashierId: cashier._id,
      cashierName: cashier.fullName,
      customerDetails: {
        name: "Claire Beaumont",
        email: "claire@studio.co",
        phone: "+1 212 555 0198",
      },
      deliveryMode: "TAKE_AWAY",
      items: [
        {
          productId: products[0]._id,
          skuSnapshot: products[0].sku,
          nameSnapshot: products[0].name,
          domainTypeSnapshot: "OPTICAL",
          variantColor: "Champagne Gold",
          priceSnapshot: 215,
          taxPercentageSnapshot: 8.875,
          qty: 1,
        },
        {
          productId: products[7]._id,
          skuSnapshot: products[7].sku,
          nameSnapshot: products[7].name,
          domainTypeSnapshot: "RMS",
          priceSnapshot: 4.5,
          taxPercentageSnapshot: 8.875,
          qty: 1,
        },
      ],
      subtotal: 219.5,
      discountType: "NONE",
      discountValue: 0,
      discountAmount: 0,
      taxAmount: 19.48,
      grandTotal: 238.98,
      paymentMethod: "CARD",
      payments: [{ method: "CARD", amount: 238.98 }],
      paymentStatus: "PAID",
      orderStatus: "COMPLETED",
    },
    {
      orderNumber: "WEB-100422",
      source: "WEB_STORE",
      customerId: demoCustomer._id,
      customerDetails: {
        name: demoCustomer.name,
        email: demoCustomer.email,
        phone: demoCustomer.phoneNumber,
      },
      deliveryMode: "DELIVERY",
      items: [
        {
          productId: products[2]._id,
          skuSnapshot: products[2].sku,
          nameSnapshot: products[2].name,
          domainTypeSnapshot: "OPTICAL",
          variantColor: "Brushed Brass / Green",
          priceSnapshot: 189,
          taxPercentageSnapshot: 8.875,
          qty: 1,
        },
      ],
      subtotal: 189,
      discountType: "NONE",
      discountValue: 0,
      discountAmount: 0,
      taxAmount: 16.77,
      grandTotal: 205.77,
      paymentMethod: "ONLINE",
      payments: [{ method: "ONLINE", amount: 205.77 }],
      paymentStatus: "PAID",
      orderStatus: "COMPLETED",
    },
  ]);

  const seededOrders = await Order.find().sort({ createdAt: 1 });
  if (seededOrders.length >= 2) {
    await Review.create([
      {
        orderId: seededOrders[0]._id,
        orderNumber: seededOrders[0].orderNumber,
        customerName: "Ayesha Siddiqui",
        customerCity: "Islamabad",
        rating: 5,
        title: "Featherlight Titanium & Instant Rx Fitting",
        comment:
          "Picked up my Atlas Brushed Titanium frames from F-7 Markaz. The digital PD scan and Zeiss BlueCut lenses were ready the same afternoon.",
        productNames: ["Atlas Brushed Titanium"],
        isFeatured: true,
      },
      {
        orderId: new (require("mongoose").Types.ObjectId)(),
        orderNumber: "WEB-100398",
        customerName: "Hamza Tariq",
        customerCity: "Lahore",
        rating: 5,
        title: "Best Polarized Sunglasses in Pakistan",
        comment:
          "The Solaris Aviator cut glare completely on the motorway. Packaging felt like a luxury watch box.",
        productNames: ["Solaris Aviator Polarized"],
        isFeatured: true,
      },
      {
        orderId: new (require("mongoose").Types.ObjectId)(),
        orderNumber: "WEB-100405",
        customerName: "Zainab Raza",
        customerCity: "Karachi",
        rating: 5,
        title: "Mazzucchelli Acetate Quality is Unmatched",
        comment:
          "Entered my prescription online and received my Marais Cat-Eye within 48 hours. Zero adjustment needed.",
        productNames: ["Marais Sculpted Cat-Eye"],
        isFeatured: true,
      },
    ]);
  }

  console.log("Seed complete: Users, Categories, Products, and Sample Orders created.");
};

module.exports = { seedIfEmpty };
