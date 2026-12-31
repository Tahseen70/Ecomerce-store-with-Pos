const { Readable } = require("stream");
const cloudinary = require("cloudinary").v2;

cloudinary.config({
  cloud_name: process.env.CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  timeout: 86400000,
});

const sanitizePublicId = (id) => {
  return String(id || "")
    .replace(/[^a-zA-Z0-9\-_./]/g, "_")
    .replace(/_+/g, "_")
    .toLowerCase();
};

const isCloudinaryConfigured = () =>
  Boolean(
    process.env.CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET,
  );

const cloudinaryUploadUrl = async (urlOrDataUri, options = {}) => {
  const safeOptions = {
    folder: "concept_eyewear",
    ...options,
  };
  if (safeOptions.folder) {
    safeOptions.folder = sanitizePublicId(safeOptions.folder);
  }
  return cloudinary.uploader.upload(urlOrDataUri, safeOptions);
};

const cloudinaryUpload = async (image, options = {}) => {
  const buffer = image?.data;
  if (!buffer) {
    throw new Error("Image file buffer is required");
  }
  return new Promise((resolve, reject) => {
    const safeOptions = {
      folder: "concept_eyewear",
      ...options,
    };
    if (safeOptions.folder) {
      safeOptions.folder = sanitizePublicId(safeOptions.folder);
    }

    const uploadStream = cloudinary.uploader.upload_stream(
      safeOptions,
      (error, result) => {
        if (error) reject(error);
        else resolve(result);
      },
    );

    Readable.from(buffer).pipe(uploadStream);
  });
};

const cloudinaryUploadStream = async (buffer, options = {}) => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      options,
      (error, result) => {
        if (error) reject(error);
        else resolve(result);
      },
    );
    Readable.from(buffer).pipe(uploadStream);
  });
};

const extractCloudinaryPublicId = (url) => {
  if (!url || typeof url !== "string") return "";
  if (!url.includes("res.cloudinary.com") || !url.includes("/upload/")) {
    return "";
  }
  try {
    const afterUpload = url.split("/upload/")[1];
    if (!afterUpload) return "";
    // Remove version segment (e.g. v1789395545/) and file extension
    const withoutQuery = afterUpload.split("?")[0];
    const withoutVersion = withoutQuery.replace(/^v\d+\//, "");
    const publicId = withoutVersion.replace(/\.[^/.]+$/, "");
    return decodeURIComponent(publicId);
  } catch {
    return "";
  }
};

const removeCloudinaryImage = async (publicId) => {
  if (!publicId) {
    throw new Error("No public ID provided.");
  }
  try {
    return await cloudinary.uploader.destroy(publicId);
  } catch (error) {
    throw new Error(`Failed to remove image: ${error.message}`);
  }
};

module.exports = {
  cloudinary,
  isCloudinaryConfigured,
  sanitizePublicId,
  cloudinaryUploadUrl,
  cloudinaryUpload,
  cloudinaryUploadStream,
  extractCloudinaryPublicId,
  removeCloudinaryImage,
};
