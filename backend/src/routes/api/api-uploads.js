import express from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { addImage } from "../../data/images-dao.js";
import { authenticate } from "../../middleware/auth.js";

const router = express.Router();

function makeDiskStorage(subdir) {
  return multer.diskStorage({
    destination: (req, file, cb) => {
      const uploadDir = path.join("public", "uploads", subdir);
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
      }
      cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
      cb(null, `${subdir}-${uniqueSuffix}${path.extname(file.originalname)}`);
    }
  });
}

const imageFilter = (req, file, cb) => {
  const allowedReg = /jpeg|jpg|png|gif/;
  const extname = allowedReg.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedReg.test(file.mimetype);
  if (extname && mimetype) return cb(null, true);
  cb(new Error("Only image files are allowed (jpeg, jpg, png, gif)"));
};

const articleUpload = multer({
  storage: makeDiskStorage("articles"),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: imageFilter
});

/**
 * POST /api/uploads/article
 * Upload article image (user only)
 * @author Nathan Naylin
 */
router.post("/article", authenticate, articleUpload.single("image"), async (req, res) => {
  const userId = req.user.id;
  if (!req.file) {
    return res.status(422).json({ error: "UnprocessableContent", message: "No file uploaded" });
  }
  const url = `/uploads/articles/${req.file.filename}`;
  const lastID = await addImage(userId, url, 'article');
  if (!lastID) {
    return res.status(500).json({
      error: "ServerError",
      message: "Failed to upload article"
    });
  }
  return res.status(201).json({ id: lastID, url });
});

const avatarUpload = multer({
  storage: makeDiskStorage("avatars"),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: imageFilter
});

/**
 * POST /api/uploads/avatar
 * Upload avatar image
 * @author Nathan Naylin
 */
router.post("/avatar", avatarUpload.single("image"), async (req, res) => {
  if (!req.file) {
    return res.status(422).json({ error: "UnprocessableContent", message: "No file uploaded" });
  }
  const url = `/uploads/avatars/${req.file.filename}`;
  const lastID = await addImage(null, url, 'avatar');
  if (!lastID) {
    return res.status(500).json({
      error: "ServerError",
      message: "Failed to upload article"
    });
  }
  return res.status(201).json({ id: lastID, url });
});

export default router;
