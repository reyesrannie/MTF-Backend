const multer = require("multer");
const path = require("path");
const fs = require("fs");

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    let folder = "uploads";
    if (file.mimetype.startsWith("image")) folder = path.join(folder, "images");
    else if (file.mimetype.startsWith("video"))
      folder = path.join(folder, "videos");

    if (!fs.existsSync(folder)) fs.mkdirSync(folder, { recursive: true });

    cb(null, folder);
  },

  filename: function (req, file, cb) {
    const safeName = file.originalname.replace(/\s+/g, "_");
    const finalName = Date.now() + "-" + safeName;
    const folder = file.mimetype.startsWith("image")
      ? "uploads/images"
      : "uploads/videos";
    const filePath = path.join(folder, finalName);

    // ✅ If file exists, mark it but still pass to req.files
    if (fs.existsSync(filePath)) {
      file.alreadyExists = true; // mark duplicate
      file.existingPath = filePath; // store path to reuse
      return cb(null, path.basename(filePath));
    }

    cb(null, finalName);
  },
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|gif|mp4|mov|avi|mkv/;
  const extname = allowedTypes.test(
    path.extname(file.originalname).toLowerCase()
  );
  const mimetype = allowedTypes.test(file.mimetype);

  if (!extname || !mimetype)
    return cb(new Error("Only images and videos are allowed"));

  cb(null, true);
};

const upload = multer({ storage, fileFilter });

module.exports = upload;
