import express from "express";

const router = express.Router();

import authRoutes from "./api-auth.js";
import userRoutes from "./api-users.js";
import bookmarkRoutes from "./api-bookmarks.js"
import likeRoutes from "./api-likes.js";
import followRoutes from "./api-follows.js";

// Authentication routes
// Mount the same router at /login and /logout (handles POST / for login and logout)
router.use("/", authRoutes);

// User routes
router.use("/users", userRoutes);

// Bookmark routes
router.use("/articles", bookmarkRoutes);

// Like routes
router.use("/", likeRoutes);

// Follow routes
router.use("/", followRoutes);

// Article Routes
import articleRoutes from "./api-articles.js";
router.use("/articles", articleRoutes);

// Uploads Routes
import uploadsRoutes from "./api-uploads.js";
router.use("/uploads", uploadsRoutes);

// Comment routes (nested under articles and standalone)
import commentRoutes from "./api-comments.js";
router.use("/", commentRoutes);

// AI routes
import aiRoutes from "./api-ai.js";
router.use("/ai", aiRoutes);

router.get("/", (req, res) => {
  /**
   * res.json() will return a 200 OK response, with Content-Type = application/json, and a JSON string equal
   * to the result of calling JSON.stringify() on the given JavaScript object.
   */
  return res.json({ message: "Hello, api!" });
});

export default router;
